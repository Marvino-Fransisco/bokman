import { afterAll, describe, expect, test } from "bun:test";
import { Linter } from "eslint";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import bokman, { architectureRules } from "../src/index";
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

const idsOf = (messages: Linter.LintMessage[]) => messages.map((message) => message.ruleId ?? `fatal: ${message.message}`);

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

describe("drizzle and zod styles", () => {
  const configurations = "modules/order/infrastructure/postgresql/orders/configurations";
  test("snakeCase.table is checked like pgTable", () => {
    const bad = idsOf(lint({ path: "platform/persistence/order.schema.ts", code: 'export const items = snakeCase.table("order", {}, () => [check("positive", x)]);' }));
    expect(bad).toEqual(expect.arrayContaining(["bokman/bkm040", "bokman/bkm041", "bokman/bkm042"]));
    expect(idsOf(lint({ path: "modules/order/infrastructure/order.schema.ts", code: 'snakeCase.table("orders", {});' }))).toContain("bokman/bkm043");
    const good = idsOf(lint({ path: `${configurations}/order.schema.ts`, code: 'export const ordersTable = snakeCase.table("orders", {}, () => [check("ck_orders_positive", x)]);' }));
    expect(good.filter((id) => /bkm04[0-3]/.test(id))).toEqual([]);
  });
  test("a zod schema may sit next to its inferred type", () => {
    const code = "export const orderResponseSchema = z.object({}); export type OrderResponse = z.infer<typeof orderResponseSchema>;";
    const found = idsOf(lint({ path: "modules/order/application/orders/dtos/response/order.response.ts", code }));
    expect(found.filter((id) => /bkm00[56]/.test(id))).toEqual([]);
  });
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
    "bokman/s1192": ['run("hello"); go("hello");', 'run("hello"); go("world");'],
    "bokman/s3776": [`function f() { ${nested} }`, "function f() { if (a) { run(); } }"],
    "bokman/s1871": [`if (a) ${block} else if (b) ${block}`, `if (a) ${block} else { run(); }`],
    "bokman/s3923": ["const x = a ? b : b;", "const x = a ? b : c;"],
    "bokman/s4144": [`function a() ${block}\nfunction b() ${block}`, `function a() ${block}`],
  };
  for (const [id, [bad, good]] of Object.entries(samples)) {
    test(id, () => {
      expect(idsOf(lint({ path: "platform/http/a.ts", code: bad }))).toContain(id);
      expect(idsOf(lint({ path: "platform/http/a.ts", code: good }))).not.toContain(id);
    });
  }
});

describe("duplicate strings", () => {
  test("the category of defineError may repeat, its other arguments may not", () => {
    const run = (code: string) => idsOf(lint({ path: "shared-kernel/domain/errors/a.error.ts", code }));
    expect(run('defineError("Validation", "A.One", "First."); defineError("Validation", "A.Two", "Second.");')).not.toContain("bokman/s1192");
    expect(run('defineError("Validation", "A.One", "Same text."); defineError("Conflict", "A.Two", "Same text.");')).toContain("bokman/s1192");
  });
});

describe("modes", () => {
  test("report warns, strict fails and off is silent", () => {
    const run = (architecture: "off" | "report" | "strict") => new Linter({ cwd: base }).verify("// note", bokman({ root: base, architecture }), { filename: path.join(base, "platform/http/a.ts") }).map((message) => message.severity);
    expect(run("report")).toEqual([1]);
    expect(run("strict")).toEqual([2]);
    expect(run("off")).toEqual([]);
  });
});
