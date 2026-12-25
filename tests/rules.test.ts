import { afterAll, describe, expect, test } from "bun:test";
import { Linter } from "eslint";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import bokman, { architectureRules } from "../src";
import { toDisk } from "../src/linter/layout";
import { cases, type Source } from "./cases";

const base = mkdtempSync(path.join(tmpdir(), "bokman-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));

function lint(source: Source): Linter.LintMessage[] {
  const root = mkdtempSync(path.join(base, "project-"));
  for (const [file, code] of Object.entries(source.also ?? {})) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), code);
  }
  return new Linter({ cwd: root }).verify(source.code, bokman({ root }), { filename: path.join(root, source.path) });
}

const idsOf = (messages: Linter.LintMessage[]) =>
  messages.map((message) => message.ruleId ?? `fatal: ${message.message}`);

describe("architecture rules", () => {
  test("every rule has a case", () => {
    expect(Object.keys(cases).sort()).toEqual(architectureRules.map((rule) => rule.id));
  });
  for (const [id, { bad, good }] of Object.entries(cases)) {
    test(id, () => {
      const rule = `bokman/${id.toLowerCase()}`;
      expect(idsOf(lint(bad))).toContain(rule);
      const clean = idsOf(lint(good));
      expect(clean).not.toContain(rule);
      expect(clean.filter((item) => item.startsWith("fatal"))).toEqual([]);
    });
  }
});

describe("a project with its code in src", () => {
  const inSource = (source: Source): Source => ({
    ...source,
    path: toDisk(source.path, "src"),
    also: Object.fromEntries(Object.entries(source.also ?? {}).map(([file, code]) => [toDisk(file, "src"), code])),
  });
  for (const [id, { bad, good }] of Object.entries(cases)) {
    test(id, () => {
      const rule = `bokman/${id.toLowerCase()}`;
      expect(idsOf(lint(inSource(bad)))).toContain(rule);
      expect(idsOf(lint(inSource(good)))).not.toContain(rule);
    });
  }
  test("a platform folder is reported, and a technical module is called only by adapters", () => {
    expect(idsOf(lint({ path: "src/platform/http/a.ts", code: "export {};" }))).toEqual(
      expect.arrayContaining(["bokman/bkm028", "bokman/bkm037"]),
    );
    const uses = (path: string, source: string) =>
      idsOf(lint({ path, code: `import { a } from "${source}";` })).filter((id) => /bkm0(27|50)/.test(id));
    const database = "@/modules/persistence/api/public/database";
    expect(uses("src/modules/order/infrastructure/postgresql/orders/repositories/a.ts", database)).toEqual([]);
    expect(uses("src/modules/order/application/orders/commands/a.handler.ts", database)).toContain("bokman/bkm027");
    expect(
      uses(
        "src/modules/order/infrastructure/postgresql/orders/repositories/a.ts",
        "@/modules/persistence/infrastructure/postgresql/configurations/database.options",
      ),
    ).toEqual(expect.arrayContaining(["bokman/bkm027", "bokman/bkm050"]));
  });
  test("a file beside the four folders has no place", () => {
    expect(idsOf(lint({ path: "src/helpers/a.ts", code: "export {};" }))).toContain("bokman/bkm028");
    expect(idsOf(lint({ path: "src/a.ts", code: "export {};" }))).toContain("bokman/bkm028");
  });
});

describe("options schemas", () => {
  const found = (code: string, path = "hosts/api/http/configurations/http.options.ts") =>
    idsOf(lint({ path, code })).filter((id) => id === "bokman/bkm077");
  test("each check that always passes is reported, only in options", () => {
    for (const value of ["z.string()", "z.coerce.string().min(1)", "z.coerce.boolean()", "z.url().catch('a')"])
      expect(found(`const schema = z.object({ A: ${value} });`)).toHaveLength(1);
    expect(found("const load = () => read().catch(() => 1);")).toEqual([]);
    expect(found("const schema = z.object({ A: z.string() });", "hosts/api/http/a.ts")).toEqual([]);
  });
});

describe("spacing", () => {
  const messages = (code: string) =>
    idsOf(lint({ path: "hosts/api/a.ts", code })).filter((id) => id === "padding-line-between-statements");
  test("a step is separated from the next by a blank line", () => {
    expect(messages("const a = 1;\nif (a) {\n  run();\n}\nstop();")).toHaveLength(2);
    expect(messages("const a = 1;\nconst b = 2;\n\nif (a) {\n  run();\n}\n\nstop(b);\nleave();")).toEqual([]);
  });
});

describe("drizzle and zod styles", () => {
  const configurations = "modules/order/infrastructure/postgresql/orders/configurations";
  test("snakeCase.table is checked like pgTable", () => {
    const bad = idsOf(
      lint({
        path: "modules/order/infrastructure/order.schema.ts",
        code: 'export const items = snakeCase.table("order", {}, () => [check("positive", x)]);',
      }),
    );
    expect(bad).toEqual(expect.arrayContaining(["bokman/bkm040", "bokman/bkm041", "bokman/bkm042"]));
    expect(
      idsOf(lint({ path: "modules/order/infrastructure/order.schema.ts", code: 'snakeCase.table("orders", {});' })),
    ).toContain("bokman/bkm043");
    const good = idsOf(
      lint({
        path: `${configurations}/order.schema.ts`,
        code: 'export const ordersTable = orderSchema.table("orders", {}, () => [check("ck_orders_positive", x)]);',
      }),
    );
    expect(good.filter((id) => /bkm04[0-3]/.test(id))).toEqual([]);
  });
  test("a zod schema may sit next to its inferred type", () => {
    const code =
      "export const orderResponseSchema = z.object({}); export type OrderResponse = z.infer<typeof orderResponseSchema>;";
    const found = idsOf(lint({ path: "modules/order/application/orders/dtos/response/order.response.ts", code }));
    expect(found.filter((id) => /bkm00[56]/.test(id))).toEqual([]);
  });
});

describe("checks that share a rule", () => {
  const app = "modules/order/application/orders";
  const domain = "modules/order/domain/orders";
  const pg = "modules/order/infrastructure/postgresql/orders";
  const contract = (member: string) => `export interface OrderRepository { ${member} }`;
  const samples: [string, string, Source, Source][] = [
    [
      "bkm010",
      "credentials in a URI",
      { path: "hosts/api/http/a.ts", code: 'const url = "postgres://admin:hunter2@db/app";' },
      { path: "hosts/api/http/a.ts", code: 'const url = "postgres://db/app";' },
    ],
    [
      "bkm010",
      "a password in a connection string",
      { path: "hosts/api/http/a.ts", code: 'const url = "Host=db;Password=hunter2";' },
      { path: "hosts/api/http/a.ts", code: 'const url = "Host=db";' },
    ],
    [
      "bkm010",
      "a private key",
      { path: "hosts/api/http/a.ts", code: "const pem = `-----BEGIN RSA PRIVATE KEY-----`;" },
      { path: "hosts/api/http/a.ts", code: "const pem = `-----BEGIN CERTIFICATE-----`;" },
    ],
    [
      "bkm024",
      "literals in the http kit",
      { path: "hosts/api/http/a.ts", code: 'run("text");' },
      { path: "hosts/worker/a.ts", code: 'run("text");' },
    ],
    [
      "bkm027",
      "folders that depend on each other",
      {
        path: app + "/commands/a.ts",
        code: 'import { b } from "../mappers/b";',
        also: { [app + "/mappers/b.ts"]: 'import { a } from "../commands/a";' },
      },
      {
        path: app + "/commands/a.ts",
        code: 'import { b } from "../mappers/b";',
        also: { [app + "/mappers/b.ts"]: "" },
      },
    ],
    [
      "bkm027",
      "a technology in the shared kernel",
      { path: "shared-kernel/application/a.ts", code: 'import { sql } from "drizzle-orm";' },
      { path: "modules/persistence/api/public/a.ts", code: 'import { sql } from "drizzle-orm";' },
    ],
    [
      "bkm027",
      "an HTTP call in application",
      { path: app + "/commands/a.handler.ts", code: "fetch(url);" },
      { path: "modules/order/infrastructure/stripe/a.ts", code: "fetch(url);" },
    ],
    [
      "bkm028",
      "an adapter outside infrastructure",
      {
        path: app + "/commands/a.ts",
        code: 'import type { Mailer } from "../../common/contracts/outbound/mailer"; export function createSmtpMailer(): Mailer { return x; }',
      },
      {
        path: "modules/order/infrastructure/smtp/smtp-mailer.ts",
        code: 'import type { Mailer } from "../../application/common/contracts/outbound/mailer"; export function createSmtpMailer(): Mailer { return x; }',
      },
    ],
    [
      "bkm029",
      "a wire type outside its version",
      {
        path: "modules/order/infrastructure/stripe/a.ts",
        code: 'import type { A } from "./v1/dtos/response/stripe-a.response";',
      },
      {
        path: "modules/order/infrastructure/stripe/v1/a.ts",
        code: 'import type { A } from "./dtos/response/stripe-a.response";',
      },
    ],
    [
      "bkm030",
      "another aggregate's table",
      {
        path: pg + "/repositories/a.ts",
        code: 'import { paymentsTable } from "../../payments/configurations/payment.schema"; export function createA(): OrderRepository { return db.select().from(paymentsTable); }',
      },
      {
        path: pg + "/repositories/a.ts",
        code: 'import { ordersTable } from "../configurations/order.schema"; export function createA(): OrderRepository { return db.select().from(ordersTable); }',
      },
    ],
    [
      "bkm030",
      "a projection",
      { path: pg + "/repositories/a.ts", code: "db.select({ id: a.id, name: a.name });" },
      { path: pg + "/repositories/a.ts", code: "db.select();" },
    ],
    [
      "bkm037",
      "a folder that is no aggregate",
      { path: "modules/order/infrastructure/postgresql/misc/queries/a.ts", code: "" },
      { path: pg + "/queries/a.ts", code: "", also: { [domain + "/order.entity.ts"]: "" } },
    ],
    [
      "bkm039",
      "a code without its module",
      {
        path: domain + "/errors/line.error.ts",
        code: 'export const LineError = { a: defineError("NotFound", "Line.NotFound", "x") };',
      },
      {
        path: domain + "/errors/line.error.ts",
        code: 'export const LineError = { a: defineError("NotFound", "Order.Line.NotFound", "x") };',
      },
    ],
    [
      "bkm040",
      "an enum outside the module schema",
      { path: pg + "/a.enum.ts", code: 'pgEnum("status", S);' },
      { path: pg + "/a.enum.ts", code: 'orderSchema.enum("status", S);' },
    ],
    [
      "bkm040",
      "a schema with another name",
      {
        path: "modules/order/infrastructure/postgresql/configurations/order.schema.ts",
        code: 'snakeCase.schema("orders");',
      },
      {
        path: "modules/order/infrastructure/postgresql/configurations/order.schema.ts",
        code: 'snakeCase.schema("order");',
      },
    ],
    [
      "bkm043",
      "a table in another aggregate",
      {
        path: "modules/order/infrastructure/postgresql/payments/configurations/order.schema.ts",
        code: 'orderSchema.table("orders", {});',
        also: { [domain + "/order.entity.ts"]: "" },
      },
      {
        path: pg + "/configurations/order.schema.ts",
        code: 'orderSchema.table("orders", {});',
        also: { [domain + "/order.entity.ts"]: "" },
      },
    ],
    [
      "bkm074",
      "a repository that writes with a raw statement",
      {
        path: pg + "/repositories/order-repository.ts",
        code: 'import { OrderSql } from "../sql/order.sql"; db.execute(sql.raw(OrderSql.closeAll));',
        also: {
          [pg + "/sql/order.sql.ts"]: 'export const OrderSql = { closeAll: "UPDATE orders SET closed = true" };',
        },
      },
      {
        path: pg + "/repositories/order-repository.ts",
        code: 'import { OrderSql } from "../sql/order.sql"; db.execute(sql.raw(OrderSql.purgeOld));',
        also: {
          [pg + "/sql/order.sql.ts"]: 'export const OrderSql = { purgeOld: "DELETE FROM orders WHERE closed" };',
        },
      },
    ],
    [
      "bkm013",
      "a controller that leaves out its module",
      {
        path: "modules/order/api/http/controllers/payments.controller.ts",
        code: 'new Elysia({ prefix: "/payments" });',
      },
      {
        path: "modules/order/api/http/controllers/payments.controller.ts",
        code: 'new Elysia({ prefix: "/order/payments" });',
      },
    ],
    [
      "bkm013",
      "a controller that repeats its module",
      {
        path: "modules/order/api/http/controllers/order-lines.controller.ts",
        code: 'new Elysia({ prefix: "/order/order-lines" });',
      },
      {
        path: "modules/order/api/http/controllers/order-lines.controller.ts",
        code: 'new Elysia({ prefix: "/order/lines" });',
      },
    ],
    [
      "bkm053",
      "a file that is not sent through fileResponses",
      {
        path: "modules/order/api/http/controllers/order.controller.ts",
        code: 'export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", async () => new Response(await orders.exportAsync()), {});',
      },
      {
        path: "modules/order/api/http/controllers/order.controller.ts",
        code: 'export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", async () => fileResponses.download(await orders.exportAsync()), {});',
      },
    ],
    [
      "bkm053",
      "a webhook reply that is not sent through rawResponses",
      {
        path: "modules/order/api/http/controllers/order.controller.ts",
        code: 'export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", async () => { await orders.notifyAsync(); return true; }, {});',
      },
      {
        path: "modules/order/api/http/controllers/order.controller.ts",
        code: 'export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", async () => { await orders.notifyAsync(); return rawResponses.empty(); }, { raw: "Payment provider notification" });',
      },
    ],
    [
      "bkm053",
      "a raw reply that is not declared in the route options",
      {
        path: "modules/order/api/http/controllers/order.controller.ts",
        code: 'export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", async () => rawResponses.empty(), {});',
      },
      {
        path: "modules/order/api/http/controllers/order.controller.ts",
        code: 'export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", async () => rawResponses.empty(), { raw: "Payment provider notification" });',
      },
    ],
    [
      "bkm053",
      "a route declared raw that answers in the envelope",
      {
        path: "modules/order/api/http/controllers/order.controller.ts",
        code: 'export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", async () => apiResponses.empty(), { raw: "Payment provider notification" });',
      },
      {
        path: "modules/order/api/http/controllers/order.controller.ts",
        code: 'export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", async () => apiResponses.empty(), {});',
      },
    ],
    [
      "bkm053",
      "two helpers in one action",
      {
        path: "modules/order/api/http/controllers/order.controller.ts",
        code: 'export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", async () => { if (await orders.isRawAsync()) return rawResponses.empty(); return apiResponses.empty(); }, {});',
      },
      {
        path: "modules/order/api/http/controllers/order.controller.ts",
        code: 'export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", async () => { if (await orders.isRawAsync()) return apiResponses.of(1); return apiResponses.empty(); }, {});',
      },
    ],
    [
      "bkm070",
      "an aggregate without a root",
      { path: domain + "/value-objects/a.ts", code: "" },
      { path: domain + "/value-objects/a.ts", code: "", also: { [domain + "/order.entity.ts"]: "" } },
    ],
    [
      "bkm072",
      "a repository in a domain service",
      {
        path: "modules/order/domain/services/a.ts",
        code: 'import type { OrderRepository } from "../orders/order-repository";  export function a() {}',
      },
      {
        path: "modules/order/domain/services/a.ts",
        code: 'import type { Order } from "../orders/order.entity"; import type { Payment } from "../payments/payment.entity"; export function pay(order: Order): Payment { return x; }',
      },
    ],
    [
      "bkm074",
      "a read model from a repository",
      { path: domain + "/order-repository.ts", code: contract("getTotalAsync(): Promise<number>") },
      {
        path: domain + "/order-repository.ts",
        code: contract(
          "getDueAsync(): Promise<readonly Order[] | undefined>; saveAsync(order: Order): Promise<void>; purgeAsync(): Promise<number>",
        ),
      },
    ],
    [
      "bkm074",
      "a write that returns data",
      { path: domain + "/order-repository.ts", code: contract("addAsync(order: Order): Promise<string>") },
      { path: domain + "/order-repository.ts", code: contract("addAsync(order: Order): Promise<void>") },
    ],
    [
      "ca2016",
      "a signal that stops here",
      {
        path: "modules/order/infrastructure/stripe/a.ts",
        code: "async function aAsync(signal?: AbortSignal) { signal?.throwIfAborted(); await fetch(url); }",
      },
      {
        path: "modules/order/infrastructure/stripe/a.ts",
        code: "async function aAsync(signal?: AbortSignal) { await fetch(url, { signal }); }",
      },
    ],
    [
      "ca2254",
      "a log message built at runtime",
      { path: "hosts/worker/a.ts", code: "logger.info(`Order ${id} failed`);" },
      { path: "hosts/worker/a.ts", code: 'logger.info({ id }, "Order failed");' },
    ],
  ];
  for (const [rule, name, bad, good] of samples) {
    test(`${rule}: ${name}`, () => {
      expect(idsOf(lint(bad))).toContain(`bokman/${rule}`);
      const clean = idsOf(lint(good));
      expect(clean).not.toContain(`bokman/${rule}`);
      expect(clean.filter((item) => item.startsWith("fatal"))).toEqual([]);
    });
  }
});

describe("sonar rules", () => {
  const nested = "if (a) { ".repeat(6) + "run();" + " }".repeat(6);
  const block = "{\n  one();\n  two();\n  three();\n}";
  const samples: Record<string, [string, string]> = {
    "no-empty": ["if (a) {}", "if (a) { run(); }"],
    "no-magic-numbers": ["run(42);", "const limit = 42; run(limit);"],
    "max-depth": [`function f() { ${nested} }`, "function f() { if (a) { run(); } }"],
    "max-lines-per-function": [`function f() {\n${"run();\n".repeat(81)}}`, "function f() { run(); }"],
    "@typescript-eslint/no-unused-vars": ["export function f(a: string) {}", "export function f(_a: string) {}"],
    "bokman/s1192": [
      'run("hello world"); go("hello world"); stop("hello world");',
      'run("hello world"); go("hello world"); stop("other words");',
    ],
    "bokman/s3776": [`function f() { ${nested} }`, "function f() { if (a) { run(); } }"],
    "bokman/s1871": [`if (a) ${block} else if (b) ${block}`, `if (a) ${block} else { run(); }`],
    "bokman/s3923": ["const x = a ? b : b;", "const x = a ? b : c;"],
    "bokman/s4144": [`function a() ${block}\nfunction b() ${block}`, `function a() ${block}`],
  };
  for (const [id, [bad, good]] of Object.entries(samples)) {
    test(id, () => {
      expect(idsOf(lint({ path: "hosts/api/http/a.ts", code: bad }))).toContain(id);
      expect(idsOf(lint({ path: "hosts/api/http/a.ts", code: good }))).not.toContain(id);
    });
  }
});

describe("duplicate strings", () => {
  test("the category of defineError may repeat, its other arguments may not", () => {
    const run = (code: string) => idsOf(lint({ path: "shared-kernel/domain/errors/a.error.ts", code }));
    expect(
      run(
        'defineError("BusinessRule", "A.One", "First."); defineError("BusinessRule", "A.Two", "Second."); defineError("BusinessRule", "A.Three", "Third.");',
      ),
    ).not.toContain("bokman/s1192");
    expect(
      run(
        'defineError("Validation", "A.One", "Same text."); defineError("Conflict", "A.Two", "Same text."); defineError("NotFound", "A.Three", "Same text.");',
      ),
    ).toContain("bokman/s1192");
  });
  test("two uses, and strings under ten characters, are allowed as in SonarQube", () => {
    const run = (code: string) => idsOf(lint({ path: "hosts/api/http/a.ts", code }));
    expect(run('run("hello world"); go("hello world");')).not.toContain("bokman/s1192");
    expect(run('run("fulfilled"); go("fulfilled"); stop("fulfilled");')).not.toContain("bokman/s1192");
  });
});

describe("query names", () => {
  const queryFile = "modules/order/infrastructure/postgresql/orders/queries/get-order.query.ts";
  const handlerFile = "modules/order/application/orders/queries/get-order.handler.ts";
  const found = (path: string, code: string) => idsOf(lint({ path, code })).filter((id) => id === "bokman/bkm078");
  test("the factory is named after its file and a query without input takes void", () => {
    expect(
      found(queryFile, "export function createOrderQuery(): Query<GetOrderCriteria, B> { return x; }"),
    ).toHaveLength(1);
    expect(found(queryFile, "export function createGetOrderQuery(): Query<void, B> { return x; }")).toEqual([]);
    expect(
      found(queryFile, "export function createGetOrderQuery(): Query<OrderCriteria, B> { return x; }"),
    ).toHaveLength(1);
  });
  test("a parameter is named after the criteria it takes", () => {
    const handler = (name: string) =>
      `export function createGetOrderHandler(${name}: Query<GetOrderCriteria, B>) { return { handleAsync: async () => ${name} }; }`;
    expect(found(handlerFile, handler("query"))).toHaveLength(1);
    expect(found(handlerFile, handler("getOrder"))).toEqual([]);
    expect(found(handlerFile, handler("getOrderQuery"))).toEqual([]);
  });
});

describe("constants folders", () => {
  const constants = "modules/order/application/orders/constants/lines.ts";
  const table =
    'export const LINES = [line("revenue", "RevenuesNet"), line("income", "RevenuesNet"), line("sales", "RevenuesNet")];';
  test("a constants file may repeat a string and pass literals to its own helpers", () => {
    const found = idsOf(lint({ path: constants, code: table }));
    expect(found).not.toContain("bokman/s1192");
    expect(found).not.toContain("bokman/bkm024");
  });
  test("the same code in a handler is still reported", () => {
    const found = idsOf(
      lint({ path: "modules/order/application/orders/commands/cancel-order.handler.ts", code: table }),
    );
    expect(found).toContain("bokman/s1192");
    expect(found).toContain("bokman/bkm024");
  });
});

describe("provider wire types", () => {
  const wire = "modules/order/infrastructure/stripe/v1/dtos/response/stripe-charge.response.ts";
  const schema = "export const stripeChargeResponseSchema = z.object({ amount: money, fee: money });";
  const type = "export type StripeChargeResponse = z.infer<typeof stripeChargeResponseSchema>;";
  const found = (path: string, helper: string) =>
    idsOf(lint({ path, code: `${helper}\n${schema}\n${type}` })).filter((id) => /bkm00[56]/.test(id));
  test("a private helper schema may sit beside the wire type", () => {
    expect(found(wire, "const money = z.object({ value: z.string() });")).toEqual([]);
  });
  test("an exported helper, a second type and a helper in an application DTO are still reported", () => {
    expect(found(wire, "export const money = z.object({ value: z.string() });")).toContain("bokman/bkm005");
    expect(found(wire, "type Money = { value: string };")).toContain("bokman/bkm005");
    expect(
      found("modules/order/application/orders/dtos/response/stripe-charge.response.ts", "const money = z.string();"),
    ).toContain("bokman/bkm005");
  });
});

describe("modes", () => {
  test("report warns, strict fails and off is silent", () => {
    const run = (architecture: "off" | "report" | "strict") =>
      new Linter({ cwd: base })
        .verify("// note", bokman({ root: base, architecture }), { filename: path.join(base, "hosts/api/http/a.ts") })
        .map((message) => message.severity);
    expect(run("report")).toEqual([1]);
    expect(run("strict")).toEqual([2]);
    expect(run("off")).toEqual([]);
  });
});
