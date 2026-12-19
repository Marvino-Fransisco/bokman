import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { setTimeout as wait } from "node:timers/promises";
import { UsageError } from "../shared/context";
import type { Database, RefactorPlan } from "./plan";
import type { ScenarioFile } from "./scenarios";

export type Rows = Record<string, { added: unknown[]; removed: unknown[] }>;
export type Recording = {
  request: { method: string; path: string };
  response: { status: number; type: string; body: unknown };
  database: Rows;
};
export type Recordings = Map<string, Recording>;

const START_LIMIT = 60_000;
const PAUSE = 150;
const TAIL = 25;
const LOGIN = "postgres";
const ROWS = `select json_object_agg(t.table_name, (xpath('/row/j/text()', query_to_xml(format('select coalesce(json_agg(r), ''[]'')::text as j from %I.%I r', t.table_schema, t.table_name), false, true, '')))[1]::text) from information_schema.tables t where t.table_type = 'BASE TABLE' and t.table_schema not in ('pg_catalog', 'information_schema', 'drizzle') and t.table_name !~ 'migration'`;

const unescape = (text: string) =>
  text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");

function docker(...args: string[]): string {
  const result = spawnSync("docker", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  if (result.status !== 0)
    throw new UsageError(`docker ${args[0]} failed: ${(result.stderr || result.error?.message || "").trim()}`);
  return result.stdout.trim();
}

class Postgres {
  private readonly container: string;
  readonly url: string;

  private constructor(container: string, port: string) {
    this.container = container;
    this.url = `postgres://${LOGIN}:${LOGIN}@127.0.0.1:${port}/app`;
  }

  static async start(image: string): Promise<Postgres> {
    if (spawnSync("docker", ["info"], { stdio: "ignore" }).status !== 0)
      throw new UsageError("Recording needs Docker for its own PostgreSQL; start Docker and run it again");
    const container = docker("run", "--rm", "-d", "-p", "127.0.0.1::5432", "-e", `POSTGRES_PASSWORD=${LOGIN}`, image);
    const database = new Postgres(container, docker("port", container, "5432/tcp").split(":").at(-1)!);
    const limit = Date.now() + START_LIMIT;
    while (
      spawnSync("docker", ["exec", container, "pg_isready", "-h", "127.0.0.1", "-U", LOGIN], { stdio: "ignore" })
        .status !== 0
    ) {
      if (Date.now() > limit) {
        database.stop();
        throw new UsageError("PostgreSQL did not start within a minute");
      }
      await wait(PAUSE);
    }
    database.sql("create database app");
    return database;
  }

  private sql(query: string, name = LOGIN): string {
    return docker("exec", this.container, "psql", "-U", LOGIN, "-d", name, "-v", "ON_ERROR_STOP=1", "-At", "-c", query);
  }

  keep(): void {
    this.sql("create database kept template app");
  }

  restore(): void {
    this.sql("drop database app with (force)");
    this.sql("create database app template kept");
  }

  rows(): Record<string, unknown[]> {
    const tables = JSON.parse(this.sql(ROWS, "app") || "{}") as Record<string, string>;
    return Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, JSON.parse(unescape(rows))]));
  }

  stop(): void {
    spawnSync("docker", ["stop", "-t", "1", this.container], { stdio: "ignore" });
  }
}

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => resolve(typeof address === "object" && address ? address.port : 0));
    });
  });

class Api {
  private child: ChildProcess | undefined;
  private output: string[] = [];
  private address = "";

  constructor(
    private readonly root: string,
    private readonly plan: RefactorPlan,
    private readonly environment: Record<string, string>,
  ) {}

  async start(): Promise<void> {
    const port = await freePort();
    this.address = `http://127.0.0.1:${port}`;
    this.output = [];
    const child = spawn(this.plan.start, {
      cwd: this.root,
      shell: true,
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, ...this.environment, [this.plan.portVariable]: String(port) },
    });
    this.child = child;
    for (const pipe of [child.stdout!, child.stderr!])
      pipe.on("data", (chunk: Buffer) => this.output.push(...chunk.toString().split("\n")));
    const limit = Date.now() + START_LIMIT;
    while (!(await this.answers())) {
      if (child.exitCode !== null || Date.now() > limit) {
        await this.stop();
        throw new UsageError(
          `'${this.plan.start}' does not answer on ${this.plan.portVariable}=${port}:\n${this.output.filter(Boolean).slice(-TAIL).join("\n")}`,
        );
      }
      await wait(PAUSE);
    }
  }

  private async answers(): Promise<boolean> {
    try {
      await (await fetch(this.address)).arrayBuffer();
      return true;
    } catch {
      return false;
    }
  }

  async send(
    method: string,
    path: string,
    headers: Record<string, string>,
    body: unknown,
  ): Promise<Recording["response"]> {
    const payload = body === null || body === undefined ? {} : { body: JSON.stringify(body) };
    const response = await fetch(this.address + path, {
      method,
      redirect: "manual",
      headers: { ...(payload.body ? { "content-type": "application/json" } : {}), ...headers },
      ...payload,
    });
    const text = await response.text();
    const type = (response.headers.get("content-type") ?? "").split(";")[0]!;
    return { status: response.status, type, body: /json/.test(type) && text ? JSON.parse(text) : text };
  }

  async stop(): Promise<void> {
    const child = this.child;
    this.child = undefined;
    if (!child?.pid || child.exitCode !== null) return;
    const ended = new Promise((resolve) => child.once("close", resolve));
    const signal = (name: NodeJS.Signals) => {
      try {
        process.kill(-child.pid!, name);
      } catch {
        child.kill(name);
      }
    };
    signal("SIGTERM");
    if ((await Promise.race([ended, wait(3000, "late")])) === "late") signal("SIGKILL");
  }
}

const orderKey = (row: unknown) =>
  JSON.stringify(row)
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, "")
    .replace(/\d{4}-\d{2}-\d{2}T[\d:.+Z-]+/g, "");

function changes(before: Record<string, unknown[]>, after: Record<string, unknown[]>): Rows {
  const result: Rows = {};
  for (const table of [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()) {
    const left = (before[table] ?? []).map((row) => JSON.stringify(row));
    const right = (after[table] ?? []).map((row) => JSON.stringify(row));
    const only = (items: string[], others: string[]) => {
      const known = new Set(others);
      return items
        .filter((item) => !known.has(item))
        .map((item) => JSON.parse(item))
        .sort((a, b) => orderKey(a).localeCompare(orderKey(b)));
    };
    const change = { added: only(right, left), removed: only(left, right) };
    if (change.added.length + change.removed.length > 0) result[table] = change;
  }
  return result;
}

function prepare(root: string, database: Database, environment: Record<string, string>): void {
  for (const command of [database.migrate, database.seed].filter(Boolean)) {
    const result = spawnSync(command, {
      cwd: root,
      shell: true,
      encoding: "utf8",
      env: { ...process.env, ...environment },
    });
    if (result.status !== 0)
      throw new UsageError(
        `'${command}' failed:\n${`${result.stdout}${result.stderr}`.trim().split("\n").slice(-TAIL).join("\n")}`,
      );
  }
}

export async function record(root: string, plan: RefactorPlan, files: Map<string, ScenarioFile>): Promise<Recordings> {
  const postgres = plan.database ? await Postgres.start(plan.database.image) : undefined;
  const environment = { ...plan.environment, ...(postgres ? { [plan.database!.variable]: postgres.url } : {}) };
  const api = new Api(root, plan, environment);
  const recordings: Recordings = new Map();
  const stop = () => {
    void api.stop();
    postgres?.stop();
    process.exit(130);
  };
  process.once("SIGINT", stop);
  try {
    if (postgres) {
      prepare(root, plan.database!, environment);
      postgres.keep();
    }
    await api.start();
    for (const [slug, { method, scenarios }] of files) {
      for (const scenario of scenarios) {
        const before = postgres?.rows() ?? {};
        const response = await api.send(method, scenario.path, scenario.headers, scenario.body);
        if (response.status !== scenario.status)
          throw new UsageError(
            `${slug} '${scenario.name}' answered ${response.status} instead of ${scenario.status}: ${JSON.stringify(response.body).slice(0, 500)}`,
          );
        const database = changes(before, postgres?.rows() ?? {});
        recordings.set(`${slug}/${scenario.name}`, { request: { method, path: scenario.path }, response, database });
        if (Object.keys(database).length === 0 && method === "GET") continue;
        await api.stop();
        postgres?.restore();
        await api.start();
      }
    }
    return recordings;
  } finally {
    process.removeListener("SIGINT", stop);
    await api.stop();
    postgres?.stop();
  }
}

export type Difference = { path: string; before: unknown; after: unknown };

export function differences(before: unknown, after: unknown, at = ""): Difference[] {
  if (Object.is(before, after)) return [];
  if (Array.isArray(before) && Array.isArray(after) && before.length === after.length)
    return before.flatMap((item, index) => differences(item, after[index], `${at}[${index}]`));
  const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);
  if (isObject(before) && isObject(after))
    return [...new Set([...Object.keys(before), ...Object.keys(after)])].flatMap((key) =>
      differences(before[key], after[key], at ? `${at}.${key}` : key),
    );
  return [{ path: at, before, after }];
}

export const general = (path: string) => path.replace(/\[\d+\]/g, "[*]");
export const varies = (normalize: string[], slug: string, path: string) =>
  normalize.some((rule) =>
    [general(path), `${slug}: ${general(path)}`].some(
      (value) => value === rule || value.startsWith(`${rule}.`) || value.startsWith(`${rule}[`),
    ),
  );
