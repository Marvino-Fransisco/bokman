import { afterAll, describe, expect, test } from "bun:test";
import { ESLint } from "eslint";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { addModule } from "../src/commands/add/module";
import { addFirewall } from "../src/commands/add/firewall";
import { blocked } from "../src/commands/check/guard";
import { scaffold } from "../src/commands/add/scaffold";
import { verifyConfig } from "../src/commands/check/verify-config";
import { addDatabase, addKernel, setup } from "../src/commands/setup/setup";
import bokman from "../src";

const base = mkdtempSync(path.join(tmpdir(), "bokman-setup-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));

const project = (files: Record<string, string> = {}) => {
  const root = mkdtempSync(path.join(base, "project-"));
  for (const [file, content] of Object.entries(files)) writeFileSync(path.join(root, file), content);
  return root;
};
const run = (target: string, extra = {}) => setup({ target, dryRun: false, install: false, hooks: false, ...extra });
const read = (root: string, file: string) => readFileSync(path.join(root, file), "utf8");

describe("setup", () => {
  test("a new project and a generated module have no violations in strict mode", async () => {
    const root = project();
    expect(run(root)).toBe(0);
    for (const [name, aggregate] of [
      ["billing", "invoice"],
      ["order", "order"],
      ["price-list", "price-category"],
    ] as const)
      addModule({ target: root, name, aggregate, dryRun: false });
    const add = (kind: string, name: string, extra = {}) =>
      expect(scaffold({ target: root, kind, name, module: "billing", dryRun: false, ...extra })).toBe(0);
    add("aggregate", "payment");
    add("entity", "invoice-line", { aggregate: "invoice" });
    add("value-object", "invoice-number", { aggregate: "invoice" });
    add("value-object", "tax-code");
    add("domain-service", "pay-invoice", { aggregates: "invoice,payment" });
    add("command", "cancel-invoice", { aggregate: "invoice" });
    add("query", "find-invoice", { aggregate: "invoice" });
    add("worker", "expire-invoices");
    add("external-request", "charge", { provider: "stripe" });
    add("external-response", "charge", { provider: "stripe", apiVersion: "2" });
    const eslint = new ESLint({ cwd: root, overrideConfigFile: true, overrideConfig: bokman({ root }) });
    const results = await eslint.lintFiles(["."]);
    expect(results.length).toBeGreaterThan(40);
    expect(
      results.flatMap((result) =>
        result.messages.map((message) => `${path.relative(root, result.filePath)}:${message.line} ${message.message}`),
      ),
    ).toEqual([]);
    expect(read(root, "eslint.config.mjs")).toContain('architecture: "strict"');
  });

  test("the firewall follows the rules and goes around every route of the host", async () => {
    const root = project();
    run(root);
    expect(() => addFirewall(root, false)).toThrow("bokman add database first");
    addDatabase(root, false);
    addModule({ target: root, name: "billing", aggregate: "invoice", dryRun: false });
    scaffold({
      target: root,
      kind: "query",
      name: "find-invoice",
      module: "billing",
      aggregate: "invoice",
      http: true,
      dryRun: false,
    });
    expect(addFirewall(root, false)).toBe(0);
    const main = read(root, "src/hosts/api/main.ts");
    expect(main.match(/const db = /g)).toHaveLength(1);
    expect(main.indexOf("createRequestGatePlugin(createFirewallGate")).toBeLessThan(main.indexOf("createApi(options"));
    expect(main).toContain("createRoutes(access, billing, firewall)");
    expect(read(root, "src/hosts/api/routes.ts")).toContain("createFirewallBansController(firewall, access)");
    expect(read(root, ".env.example")).toContain("REDIS_KEY_PREFIX=project-");
    expect(() => addFirewall(root, false)).toThrow("modules/firewall already exists");
    const eslint = new ESLint({ cwd: root, overrideConfigFile: true, overrideConfig: bokman({ root }) });
    const results = await eslint.lintFiles([
      "src/modules/firewall",
      "src/modules/persistence",
      "src/modules/key-value",
      "src/shared-kernel",
      "src/hosts",
      "tests/firewall",
      "tests/hosts",
      "tests/shared-kernel",
    ]);
    expect(results.length).toBeGreaterThan(70);
    expect(
      results.flatMap((result) => result.messages.map((item) => `${result.filePath}:${item.line} ${item.message}`)),
    ).toEqual([]);
  });

  test("a new project keeps its code in src, and an older one at its root", () => {
    const fresh = project();
    run(fresh);
    addDatabase(fresh, false);
    expect(read(fresh, "package.json")).toContain("bun src/hosts/api/main.ts");
    expect(read(fresh, "tsconfig.json")).toContain('"./src/*"');
    expect(read(fresh, "drizzle.config.ts")).toContain(
      '"./src/modules/persistence/infrastructure/postgresql/migrations"',
    );
    expect(read(fresh, "drizzle.config.ts")).toContain('"./src/modules/*/infrastructure');
    expect(existsSync(path.join(fresh, "tests/hosts/api/http-error.test.ts"))).toBe(true);
    for (const folder of ["hosts", "modules", "shared-kernel"])
      expect(existsSync(path.join(fresh, folder))).toBe(false);
    const older = project({ "package.json": "{}" });
    mkdirSync(path.join(older, "modules"));
    addKernel(older, false);
    addDatabase(older, false);
    addModule({ target: older, name: "billing", aggregate: "invoice", dryRun: false });
    expect(read(older, "drizzle.config.ts")).toContain('"./modules/persistence/infrastructure/postgresql/migrations"');
    expect(existsSync(path.join(older, "modules/billing/domain/invoices/invoice.entity.ts"))).toBe(true);
    expect(existsSync(path.join(older, "src"))).toBe(false);
  });

  test("an existing project keeps its files and starts in report mode", () => {
    const root = project({
      "package.json": '{"name":"shop","scripts":{"lint":"mine"}}',
      "CLAUDE.md": "# Mine\n",
      "AGENTS.md": "# Team\n",
    });
    run(root);
    const manifest = JSON.parse(read(root, "package.json"));
    expect(manifest.name).toBe("shop");
    expect(manifest.scripts.lint).toBe("mine");
    expect(manifest.devDependencies.bokman).toStartWith("file:");
    expect(existsSync(path.join(root, "hosts"))).toBe(false);
    expect(read(root, "eslint.config.mjs")).toContain('architecture: "report"');
    expect(read(root, "CLAUDE.md")).toStartWith("# Mine");
    expect(read(root, "AGENTS.md")).toStartWith("# Team");
  });

  test("running it twice changes nothing, and edited skills are kept", () => {
    const root = project({ "package.json": "{}" });
    run(root, { hooks: true });
    const files = ["package.json", "AGENTS.md", "CLAUDE.md", ".agents/bokman.json", ".claude/settings.json"];
    const before = files.map((file) => read(root, file));
    const skill = path.join(root, ".claude/skills/testing/SKILL.md");
    writeFileSync(skill, "mine");
    run(root, { hooks: true });
    expect(files.map((file) => read(root, file))).toEqual(before);
    expect(readFileSync(skill, "utf8")).toBe("mine");
    expect(lstatSync(path.join(root, ".claude/skills")).isSymbolicLink()).toBe(true);
  });

  test("a generated resource is wired from the endpoint to the table", async () => {
    const root = project();
    run(root);
    addDatabase(root, false);
    addModule({ target: root, name: "billing", aggregate: "invoice", dryRun: false });
    const add = (kind: string, name: string, extra = {}) =>
      expect(scaffold({ target: root, kind, name, module: "billing", dryRun: false, ...extra })).toBe(0);
    add("aggregate", "product", { crud: true, http: true, fields: "title:string,note:string?" });
    add("aggregate", "series", { crud: true, http: true, fields: "title:string" });
    add("field", "stock", { aggregate: "product", type: "integer" });
    add("command", "archive-product", { aggregate: "product", http: true });
    add("query", "search-old-products", { aggregate: "product", paged: true, http: true, controller: "old-products" });
    add("command", "settle-product", {
      aggregate: "product",
      http: true,
      raw: "Payment provider notification",
      controller: "product-notifications",
    });
    add("query", "export-product", { aggregate: "product", http: true, file: true, controller: "product-exports" });
    add("aggregate", "note", { crud: true, http: true, owned: true, fields: "title:string" });
    add("command", "pin-note", { aggregate: "note", http: true });
    add("query", "search-pinned-notes", { aggregate: "note", paged: true, http: true, controller: "pinned-notes" });
    add("controller", "reports");
    add("test:worker", "cleanup");
    const base = "src/modules/billing";
    expect(read(root, `${base}/infrastructure/billing.registration.ts`)).toContain(
      "createArchiveProductHandler(createProductRepository(db), clock)",
    );
    expect(read(root, `${base}/api/public/billing-module.ts`)).toContain(
      "archiveProductAsync(request: ArchiveProductRequest, signal?: AbortSignal): Promise<void>;",
    );
    expect(read(root, `${base}/infrastructure/postgresql/products/configurations/product.schema.ts`)).toContain(
      "stock: integer().notNull()",
    );
    expect(read(root, `${base}/infrastructure/postgresql/products/queries/get-product.query.ts`)).toContain(
      "stock: productsTable.stock",
    );
    expect(read(root, `${base}/api/http/controllers/products.controller.ts`)).toContain('.post("/:id/archive"');
    expect(read(root, `${base}/api/http/controllers/products.controller.ts`)).toContain('prefix: "/billing/products"');
    expect(read(root, `${base}/api/http/controllers/reports.controller.ts`)).toContain('prefix: "/billing/reports"');
    expect(read(root, `${base}/api/http/controllers/product-notifications.controller.ts`)).toMatch(
      /return rawResponses\.empty\(\);[^]*raw: "Payment provider notification"/,
    );
    expect(read(root, `${base}/api/http/controllers/product-exports.controller.ts`)).toContain(
      "fileResponses.download(await billing.exportProductAsync(",
    );
    expect(() => add("query", "list-products", { aggregate: "product", http: true, paged: true, file: true })).toThrow(
      "not paged",
    );
    expect(() => add("command", "void-product", { aggregate: "product", raw: "Bank" })).toThrow("--http");
    expect(() => add("command", "hide-product", { aggregate: "product", owned: true })).toThrow("--owned");
    const notes = read(root, `${base}/api/http/controllers/notes.controller.ts`);
    expect(notes).toContain("{ ...body, ownerId: await getCallerIdAsync(request) }");
    expect(notes).toContain("{ id: params.id, ownerId: await getCallerIdAsync(request) }");
    expect(notes).toContain("{ ...query, ownerId: await getCallerIdAsync(request) }");
    expect(notes).not.toContain("ownerId: t.");
    expect(notes).not.toContain("hasPermission");
    expect(read(root, `${base}/domain/notes/note.entity.ts`)).toContain(
      "createNote(id: string, ownerId: string, title: string, now: Date)",
    );
    expect(read(root, `${base}/domain/notes/note.entity.ts`)).toContain(
      "updateNote(note: Note, title: string, now: Date)",
    );
    expect(read(root, `${base}/infrastructure/postgresql/notes/configurations/note.schema.ts`)).toContain(
      'index("ix_notes_owner_id").on(table.ownerId)',
    );
    expect(read(root, `${base}/infrastructure/postgresql/notes/queries/get-note.query.ts`)).toContain(
      "and(eq(notesTable.id, id), eq(notesTable.ownerId, ownerId))",
    );
    expect(read(root, `${base}/infrastructure/postgresql/notes/queries/search-notes.query.ts`)).toContain(
      "$count(notesTable, eq(notesTable.ownerId, ownerId))",
    );
    expect(read(root, `${base}/infrastructure/postgresql/notes/queries/search-pinned-notes.query.ts`)).toContain(
      ".where(eq(notesTable.ownerId, ownerId))",
    );
    expect(read(root, `${base}/application/notes/commands/pin-note.handler.ts`)).toContain(
      "note?.ownerId !== request.ownerId",
    );
    expect(read(root, `${base}/application/notes/dtos/response/note.response.ts`)).not.toContain("ownerId");
    expect(read(root, "tests/billing/application/notes.test.ts")).toContain("another owner cannot change or delete it");
    expect(read(root, "src/hosts/api/routes.ts")).toContain("createProductsController(billing, access)");
    expect(read(root, "src/hosts/api/main.ts")).toContain("createRoutes(access, billing)");
    const eslint = new ESLint({ cwd: root, overrideConfigFile: true, overrideConfig: bokman({ root }) });
    const results = await eslint.lintFiles(["."]);
    expect(
      results.flatMap((result) =>
        result.messages.map((message) => `${path.relative(root, result.filePath)}:${message.line} ${message.message}`),
      ),
    ).toEqual([]);
  });

  test("add names what it cannot use and changes nothing", () => {
    const root = project();
    run(root);
    addModule({ target: root, name: "billing", aggregate: "invoice", dryRun: false });
    const before = read(root, "src/modules/billing/api/public/billing-module.ts");
    const product = { target: root, kind: "aggregate", name: "product", module: "billing", crud: true, dryRun: false };
    expect(() => scaffold(product)).toThrow("--fields");
    expect(() => scaffold({ ...product, fields: "price:number" })).toThrow("value object");
    expect(() => scaffold({ ...product, fields: "size:huge" })).toThrow("not a type");
    expect(existsSync(path.join(root, "src/modules/billing/domain/products"))).toBe(false);
    expect(read(root, "src/modules/billing/api/public/billing-module.ts")).toBe(before);
  });

  test("add refuses to overwrite and changes nothing", () => {
    const root = project();
    run(root);
    addModule({ target: root, name: "billing", aggregate: "invoice", dryRun: false });
    const command = {
      target: root,
      kind: "command",
      name: "cancel-invoice",
      module: "billing",
      aggregate: "invoice",
      dryRun: false,
    };
    scaffold(command);
    const entity = read(root, "src/modules/billing/domain/invoices/invoice.entity.ts");
    expect(() => scaffold(command)).toThrow("nothing was changed");
    expect(() => scaffold({ ...command, name: "pay", aggregate: "receipt" })).toThrow("does not exist");
    expect(read(root, "src/modules/billing/domain/invoices/invoice.entity.ts")).toBe(entity);
  });

  test("check config finds credentials and accepts placeholders", () => {
    expect(verifyConfig(project({ "app.json": '{"url":"postgres://admin:hunter2@db/app"}' }))).toBe(1);
    expect(verifyConfig(project({ ".env.example": "DATABASE_URL=postgres://postgres:postgres@localhost/app" }))).toBe(
      0,
    );
  });

  test("the env guard blocks secrets and allows templates", () => {
    for (const [tool, input] of [
      ["Read", { file_path: "/a/.env" }],
      ["Bash", { command: "cat apps/.env.local" }],
      ["Grep", { glob: ".env*" }],
      ["Glob", { pattern: "**/.env" }],
      ["MultiEdit", { edits: [{ file_path: ".env" }] }],
      ["apply_patch", { command: "*** Begin Patch\n*** Update File: api/.env\n+A=1\n*** End Patch" }],
      ["apply_patch", { command: "*** Begin Patch\n*** Update File: a.txt\n*** Move to: .env.local\n*** End Patch" }],
    ] as const)
      expect(blocked(tool, input)).toBe(true);
    for (const [tool, input] of [
      ["Read", { file_path: "/a/.env.example" }],
      ["Bash", { command: "echo process.env.PORT" }],
      ["Read", { file_path: "src/env.options.ts" }],
      ["apply_patch", { command: "*** Begin Patch\n*** Update File: README.md\n+Copy it to .env\n*** End Patch" }],
    ] as const)
      expect(blocked(tool, input)).toBe(false);
  });

  test("a dry run writes nothing", () => {
    const target = path.join(base, "missing");
    run(target, { dryRun: true });
    expect(existsSync(target)).toBe(false);
  });
});
