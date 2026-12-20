import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { analyze } from "../src/commands/refactor/analysis";
import { activeScope, problemsOf, propose, type RefactorPlan } from "../src/commands/refactor/plan";
import { differences, general, record, varies } from "../src/commands/refactor/recorder";
import { endpointsOf, readScenarios, type ScenarioFile, writeScenarios } from "../src/commands/refactor/scenarios";
import { codeProblems, reason, workOf } from "../src/commands/refactor/work";

const base = mkdtempSync(path.join(tmpdir(), "bokman-refactor-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));

const schema = `import { pgTable, text, uuid } from "drizzle-orm/pg-core";
export const users = pgTable("users", { id: uuid() });
export const orders = pgTable("orders", { id: uuid(), userId: uuid().references(() => users.id) });
export const orderLines = pgTable("order_lines", { orderId: uuid().references(() => orders.id), name: text() });
`;
const files: Record<string, string> = {
  "package.json": JSON.stringify({ scripts: { start: "bun src/index.ts", "db:migrate": "drizzle-kit migrate" } }),
  "src/schema.ts": schema,
  "src/db.ts": "export const db: any = connect(process.env.DATABASE_URL);\n",
  "src/users.ts":
    'import { db } from "./db";\nimport { users } from "./schema";\nexport const addUser = () => db.insert(users).values({});\n',
  "src/orders.ts":
    'import { db } from "./db";\nimport { orders, users } from "./schema";\nexport const order = () => { db.update(users).set({}); return db.insert(orders).values({}); };\n',
  "src/user.routes.ts":
    'import { Elysia } from "elysia";\nimport { addUser } from "./users";\nexport const routes = new Elysia({ prefix: "/users" }).post("", () => addUser(), {}).get("/:id", () => 1);\n',
};
function project(extra: Record<string, string> = {}): string {
  const root = mkdtempSync(path.join(base, "project-"));
  for (const [file, text] of Object.entries({ ...files, ...extra })) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }
  spawnSync("git", ["init", "-q"], { cwd: root });
  return root;
}
const module = (plan: RefactorPlan, name: string) => plan.modules.find((item) => item.name === name)!;

describe("refactor", () => {
  test("orders the modules by their foreign keys and finds the work of the first", () => {
    const root = project();
    const analysis = analyze(root);
    const plan = propose(root, analysis);
    expect(plan.modules.map((item) => [item.name, item.level, item.tables, item.dependsOn])).toEqual([
      ["user", 0, ["users"], []],
      ["order", 1, ["order_lines", "orders"], ["user"]],
    ]);
    expect(plan.database).toMatchObject({ variable: "DATABASE_URL", migrate: "bun run db:migrate" });
    expect(problemsOf(root, plan, analysis)).toEqual([]);
    module(plan, "user").status = "active";
    const scope = activeScope(plan);
    const work = workOf(analysis, plan, scope);
    expect(work.move).toEqual(["src/users.ts"]);
    expect([...work.mixed]).toEqual([["src/orders.ts", ["orders"]]]);
    expect(work.reroute.map((use) => `${use.file}:${use.line}`)).toEqual(["src/orders.ts:3"]);
    expect(endpointsOf(analysis, scope).map((item) => `${item.method} ${item.route}`)).toEqual([
      "POST /users",
      "GET /users/:id",
    ]);
    expect(reason(analysis, "src/user.routes.ts", "users")).toEqual(["src/user.routes.ts", "src/users.ts"]);
    expect(codeProblems(analysis, plan, scope, true)).toEqual(["src/modules/user/ does not exist"]);
  });

  test("a technology is a node of its own, with its adapter, its users and its own module", () => {
    const root = project({
      "src/mail.ts":
        'import nodemailer from "nodemailer";\nexport const send = () => nodemailer.createTransport({});\n',
      "src/events.ts": 'import { RedisClient } from "bun";\nexport const events = new RedisClient();\n',
      "src/users.ts":
        'import { send } from "./mail";\nimport { users } from "./schema";\nexport const addUser = (db: any) => { send(); return db.insert(users).values({}); };\n',
      "src/orders.ts":
        'import amqp from "amqplib";\nimport { orders } from "./schema";\nexport const order = (db: any) => { amqp.connect(""); return db.insert(orders).values({}); };\n',
    });
    const analysis = analyze(root);
    expect(analysis.capabilities).toEqual([
      { id: "email", files: ["src/mail.ts"], users: [] },
      { id: "rabbit-mq", files: [], users: ["src/orders.ts"] },
      { id: "redis", files: ["src/events.ts"], users: [] },
    ]);
    const plan = propose(root, analysis);
    expect(plan.modules.map((item) => [item.name, item.level, item.capabilities])).toEqual([
      ["email", 0, ["email"]],
      ["rabbit-mq", 0, ["rabbit-mq"]],
      ["redis", 0, ["redis"]],
      ["user", 0, []],
      ["order", 1, []],
    ]);
    expect(problemsOf(root, plan, analysis)).toEqual([]);
    module(plan, "user").status = "active";
    expect([...workOf(analysis, plan, activeScope(plan)).mixed]).toEqual([["src/users.ts", ["email"]]]);
    module(plan, "user").status = "pending";
    module(plan, "email").status = "active";
    const scope = activeScope(plan);
    const work = workOf(analysis, plan, scope);
    expect([work.move, work.callers]).toEqual([["src/mail.ts"], ["src/users.ts"]]);
    expect(endpointsOf(analysis, scope).map((item) => item.route)).toEqual(["/users", "/users/:id"]);
    expect(reason(analysis, "src/user.routes.ts", "email")).toEqual([
      "src/user.routes.ts",
      "src/users.ts",
      "src/mail.ts",
    ]);
    module(plan, "email").status = "done";
    module(plan, "user").status = "active";
    expect(workOf(analysis, plan, activeScope(plan)).move).toEqual(["src/users.ts"]);
    const [redis, rabbit] = [module(plan, "redis"), module(plan, "rabbit-mq")];
    redis.tables = redis.capabilities;
    redis.capabilities = [];
    rabbit.capabilities = [];
    const problems = problemsOf(root, plan, analysis);
    expect(problems).toContain("'redis' belongs under capabilities");
    expect(problems).toContain("'rabbit-mq' is in no module");
  });

  test("reads Prisma and TypeORM models", () => {
    const prisma = `model User {\n  id String @id\n  posts Post[]\n}\nmodel Post {\n  id String @id\n  userId String\n  user User @relation(fields: [userId], references: [id])\n  @@map("posts")\n}\n`;
    const entity = `@Entity("tags") export class Tag { @ManyToOne(() => Owner) owner: Owner; }\n@Entity("owners") export class Owner { @OneToMany(() => Tag) tags: Tag[]; }\n`;
    const root = project({
      "src/schema.ts": "export {};\n",
      "src/users.ts": "export const add = (prisma: any) => prisma.post.create({});\n",
      "src/orders.ts": "export {};\n",
      "src/tag.ts": entity,
      "prisma/schema.prisma": prisma,
    });
    const { tables, uses } = analyze(root);
    expect(Object.fromEntries(tables.map((table) => [table.id, table.references]))).toEqual({
      owners: [],
      posts: ["User"],
      tags: ["owners"],
      User: [],
    });
    expect(uses.find((use) => use.table === "posts")).toMatchObject({ file: "src/users.ts", writes: true });
  });

  test("the plan is refused without a test database, with a cycle and with a lost table", () => {
    const root = project({
      "src/schema.ts": schema.replace(
        '"users", { id: uuid()',
        '"users", { id: uuid(), last: uuid().references(() => orders.id)',
      ),
    });
    const analysis = analyze(root);
    const plan = propose(root, analysis);
    expect(plan.modules).toHaveLength(1);
    plan.database = null;
    plan.modules = [
      { ...plan.modules[0]!, name: "user", tables: ["users"] },
      { ...plan.modules[0]!, name: "order", tables: ["orders"] },
    ];
    const problems = problemsOf(root, plan, analysis).join("\n");
    expect(problems).toContain("would use the real database");
    expect(problems).toContain("depend on each other");
    expect(problems).toContain("'order_lines' is in no module");
  });

  test("scenarios need a real path, a success and a failure", () => {
    const root = project();
    const analysis = analyze(root);
    const plan = propose(root, analysis);
    module(plan, "user").status = "active";
    const scope = activeScope(plan);
    const endpoints = endpointsOf(analysis, scope);
    expect(writeScenarios(root, scope, endpoints)).toBe(2);
    expect(writeScenarios(root, scope, endpoints)).toBe(0);
    expect(readScenarios(root, scope, endpoints).problems).toHaveLength(4);
  });

  test("records replies and finds the values that changed", async () => {
    const root = project({
      "server.ts":
        "Bun.serve({ port: Number(process.env.PORT), fetch: (request) => Response.json({ id: crypto.randomUUID(), path: new URL(request.url).pathname, mode: process.env.MODE }) });\n",
    });
    const plan = {
      ...propose(root, analyze(root)),
      start: "bun server.ts",
      database: null,
      environment: { MODE: "old" },
    };
    const scenario = { name: "success", path: "/a", headers: {}, body: null, status: 200 };
    const scenarios = new Map<string, ScenarioFile>([["get-a", { method: "GET", route: "/a", scenarios: [scenario] }]]);
    const before = (await record(root, plan, scenarios)).get("get-a/success");
    expect(before?.response).toMatchObject({
      status: 200,
      type: "application/json",
      body: { path: "/a", mode: "old" },
    });
    const after = (await record(root, { ...plan, environment: { MODE: "new" } }, scenarios)).get("get-a/success");
    const changed = differences(before, after).filter(
      (item) => !varies(["get-a: response.body.id"], "get-a", item.path),
    );
    expect(changed).toEqual([{ path: "response.body.mode", before: "old", after: "new" }]);
    const wrong = new Map(scenarios).set("get-a", {
      method: "GET",
      route: "/a",
      scenarios: [{ ...scenario, status: 201 }],
    });
    expect(record(root, plan, wrong)).rejects.toThrow("answered 200 instead of 201");
  });

  test("a rule covers every item of a list and everything below it", () => {
    expect(general("a[0].b[12].c")).toBe("a[*].b[*].c");
    expect(varies(["a[*].b"], "x", "a[3].b.c")).toBe(true);
    expect(varies(["a[*].b"], "x", "a[3].bc")).toBe(false);
  });
});
