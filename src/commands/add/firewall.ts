import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { kebab } from "../../linter/place";
import { packageRoot, UsageError } from "../shared/context";
import { Draft } from "./draft";
import { type DatabaseKit, databaseKit, namesOf } from "./names";
import { filesBelow } from "../shared/plan";
import { addImport, find, initializedBy, isCallTo, parse } from "./source";
import { wireController } from "./wire";

const SOURCE = path.join(packageRoot, "src", "templates", "firewall");
const HOST = "hosts/api/firewall.ts";
const EXAMPLE = ".env.example";
const CONTRACT = { name: "FirewallModule", file: "modules/firewall/api/public/firewall-module.ts" };
const MANUAL = [
  "compose it in the API host: composeFirewallModule(db, await createRedisConnectionAsync(readRedisOptions(process.env)), createSystemClock(), readFirewallOptions(process.env))",
  "start the app with new Elysia().use(createRequestGatePlugin(createFirewallGate(firewall), readRequestGateOptions(process.env, prefix))) and use every route after it; a route added before the gate never gives its place back",
  "run createViolationHistoryWorker(firewall) next to the server, so bans reach the database",
];

const adapt = (text: string, kit: DatabaseKit) =>
  text
    .replaceAll("@/modules/persistence/api/public/database", kit.database)
    .replaceAll("@/modules/persistence/api/public/unit-of-work", kit.connection)
    .replaceAll("@/modules/persistence/api/public/entity-columns", kit.columns);

function statementOf(text: string): { call: ts.CallExpression; statement: ts.ExpressionStatement } | undefined {
  const call = find(parse(text), isCallTo("createApi")) as ts.CallExpression | undefined;
  let node: ts.Node | undefined = call;
  while (node && !ts.isExpressionStatement(node)) node = ts.isSourceFile(node) ? undefined : node.parent;
  if (!call || !node || !ts.isSourceFile(node.parent)) return undefined;
  const statement = node.getText();
  return statement.startsWith("createApi(") && /\.listen\(/.test(statement) ? { call, statement: node } : undefined;
}

function protect(draft: Draft, standard: boolean): string | undefined {
  const host = draft.files("hosts").find((file) => statementOf(draft.read(file)));
  if (!host) return undefined;
  const text = draft.read(host);
  const { call, statement } = statementOf(text)!;
  const source = parse(text);
  const db = initializedBy(source, (name) => /Connection(Async)?$/.test(name));
  if (!db && !standard) return undefined;
  const clock = initializedBy(source, (name) => name === "createSystemClock");
  const prefix = call.arguments[0]!.getText();
  const before = [
    ...(db ? [] : ["const db = createPostgresConnection(readDatabaseOptions(process.env));"]),
    "const redis = await createRedisConnectionAsync(readRedisOptions(process.env));",
    `const firewall = composeFirewallModule(${db ?? "db"}, redis, ${clock ?? "createSystemClock()"}, readFirewallOptions(process.env));`,
    `const app = new Elysia().use(createRequestGatePlugin(createFirewallGate(firewall), readRequestGateOptions(process.env, ${prefix}))).use(`,
  ].join("\n");
  const after = `
startViolationHistory(
  firewall,
  async () => {
    await app.stop();
  },
  async () => {
    await redis.closeAsync();
    await ${db ?? "db"}.$client.end();
  },
);`;
  const changed =
    text.slice(0, statement.getStart()) +
    before +
    text.slice(statement.getStart(), call.getEnd()) +
    ")" +
    text.slice(call.getEnd(), statement.getEnd()) +
    after +
    text.slice(statement.getEnd());
  const imports: [string, string][] = [
    ...(db
      ? []
      : ([
          ["createPostgresConnection", "@/modules/persistence/api/public/database"],
          ["readDatabaseOptions", "@/modules/persistence/infrastructure/postgresql/configurations/database.options"],
        ] as [string, string][])),
    ...(clock ? [] : ([["createSystemClock", "@/shared-kernel/modules/time/system-clock"]] as [string, string][])),
    ["Elysia", "elysia"],
    ["createRedisConnectionAsync", "@/modules/key-value/api/public/redis-connection"],
    ["readRedisOptions", "@/modules/key-value/infrastructure/redis/configurations/redis.options"],
    ["composeFirewallModule", "@/modules/firewall/infrastructure/firewall.registration"],
    ["readFirewallOptions", "@/modules/firewall/infrastructure/redis/configurations/firewall.options"],
    ["createFirewallGate", "@/modules/firewall/api/http/firewall.gate"],
    ["createRequestGatePlugin", "@/hosts/api/http/request-gate.plugin"],
    ["readRequestGateOptions", "@/hosts/api/http/configurations/request-gate.options"],
    ["startViolationHistory", `@/${HOST.slice(0, -3)}`],
  ];
  draft.set(
    host,
    imports.reduce((result, [name, from]) => addImport(result, name, from, false), changed),
  );
  return host;
}

export function addFirewall(target: string, dryRun: boolean): number {
  const draft = new Draft(target, dryRun);
  const kit = databaseKit(draft);
  if (!draft.exists("shared-kernel/modules/http/access.ts"))
    throw new UsageError("This project has no shared-kernel/modules/http; run bokman add kernel first");
  if (!kit) throw new UsageError("The firewall keeps its ban history in PostgreSQL; run bokman add database first");
  if (draft.files("modules/firewall").length > 0)
    throw new UsageError(`${draft.at("modules/firewall")} already exists`);
  const files = filesBelow(SOURCE).map((file) => file.split(path.sep).join("/"));
  const standard = kit.database === "@/modules/persistence/api/public/database";
  for (const file of files.filter((item) => item !== HOST && !draft.exists(item)))
    draft.create(file, adapt(readFileSync(path.join(SOURCE, file), "utf8"), kit));
  const host = protect(draft, standard);
  if (host) draft.create(HOST, readFileSync(path.join(SOURCE, HOST), "utf8"));
  else draft.next.push(...MANUAL);
  wireController(draft, namesOf("firewall", "rate-limit-violation"), "firewall-bans", CONTRACT);
  const name = draft.exists("package.json") ? (JSON.parse(draft.read("package.json")).name ?? "") : "";
  const prefix =
    kebab(String(name))
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "app";
  const example = draft.exists(EXAMPLE) ? draft.read(EXAMPLE) : "";
  if (!example.includes("REDIS_URL="))
    draft.set(EXAMPLE, `${example}REDIS_URL=redis://localhost:6379\nREDIS_KEY_PREFIX=${prefix}\n`);
  draft.next.push(
    "set REDIS_URL and REDIS_KEY_PREFIX; the FIREWALL_* variables in firewall.options.ts change the limits",
    "create the migration for rate_limit_violations with the create-migration skill",
    "behind a proxy, set CLIENT_ADDRESS_HEADER to the header your proxy writes; without it every visitor has the address of the proxy",
    "pass (request) => checker.getCallerIdAsync(request) to createRequestGatePlugin to count signed-in users by their id instead of their address",
    "grant firewall.manage to the people who may list and lift bans",
  );
  return draft.commit("firewall");
}
