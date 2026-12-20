import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fixStructure } from "../src/commands/structure/structure";

const base = mkdtempSync(path.join(tmpdir(), "bokman-structure-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));

const git = (root: string, ...args: string[]) => {
  const result = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
    cwd: root,
    encoding: "utf8",
  });
  if (result.status !== 0) throw new Error(result.stderr);
};
const files = {
  "modules/shop/index.ts":
    'export * from "./domain/entities/order.entity";\nexport * from "./domain/value-objects/sku.vo";\n',
  "modules/shop/domain/entities/order.entity.ts":
    'import type { Sku } from "../value-objects/sku.vo";\nexport type Order = { sku: Sku };\nexport function createOrder(sku: Sku): Order { return { sku }; }\n',
  "modules/shop/domain/value-objects/sku.vo.ts":
    'import { SKU_LENGTH } from "../../constants/sku.const";\nexport type Sku = string;\nexport const isSku = (value: string) => value.length === SKU_LENGTH;\n',
  "modules/shop/constants/sku.const.ts": "export const SKU_LENGTH = 3;\n",
  "modules/shop/ports/order-repository.port.ts":
    'import type { Order } from "../domain/entities/order.entity";\nexport interface OrderRepository { add(order: Order): void }\n',
  "modules/shop/application/use-cases/place-order.ts":
    'import { createOrder } from "../../domain/entities/order.entity";\nimport type { OrderRepository } from "../../ports/order-repository.port";\nexport const place = (orders: OrderRepository) => orders.add(createOrder("abc"));\n',
  "bootstrap/api.ts":
    "import { createOrder, type Order, isSku } from '@/modules/shop';\nexport const order: Order = createOrder('abc');\nexport const ok = isSku('abc');\nexport type Late = import('@/modules/shop/constants/sku.const').Late;\n",
};

function project(extra: Record<string, string> = {}) {
  const root = mkdtempSync(path.join(base, "project-"));
  for (const [file, text] of Object.entries({ ...files, ...extra })) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }
  git(root, "init", "-q");
  git(root, "add", ".");
  git(root, "commit", "-q", "-m", "start");
  return root;
}
const read = (root: string, file: string) => readFileSync(path.join(root, file), "utf8");

describe("fix structure", () => {
  test("moves files to their aggregate and rewrites every import", () => {
    const root = project();
    fixStructure(root, true);
    fixStructure(root, false);
    expect(read(root, "modules/shop/domain/orders/order.entity.ts")).toContain('from "./value-objects/sku"');
    expect(read(root, "modules/shop/domain/orders/value-objects/sku.ts")).toContain('from "../constants/sku"');
    expect(read(root, "modules/shop/application/common/commands/place-order.handler.ts")).toContain(
      'from "../../../domain/orders/order-repository"',
    );
    const host = read(root, "hosts/api/main.ts");
    expect(host).toContain(
      'import { createOrder, type Order } from "@/modules/shop/domain/orders/order.entity";\nimport { isSku } from "@/modules/shop/domain/orders/value-objects/sku";',
    );
    expect(host).toContain("import('@/modules/shop/domain/orders/constants/sku')");
    expect(existsSync(path.join(root, "modules/shop/index.ts"))).toBe(false);
    expect(existsSync(path.join(root, "modules/shop/constants"))).toBe(false);
  });

  test("keeps a project inside src in src", () => {
    const root = mkdtempSync(path.join(base, "project-"));
    const inside = Object.entries(files).map(([file, text]) => [`src/${file}`, text] as const);
    for (const [file, text] of [
      ...inside,
      ["tsconfig.json", '{"compilerOptions":{"paths":{"@/*":["./src/*"]}}}'] as const,
    ]) {
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), text);
    }
    git(root, "init", "-q");
    git(root, "add", ".");
    git(root, "commit", "-q", "-m", "start");
    fixStructure(root, true);
    fixStructure(root, false);
    expect(read(root, "src/modules/shop/domain/orders/order.entity.ts")).toContain('from "./value-objects/sku"');
    expect(read(root, "src/hosts/api/main.ts")).toContain('from "@/modules/shop/domain/orders/order.entity"');
    expect(existsSync(path.join(root, "modules"))).toBe(false);
  });

  test("refuses a dirty tree, a taken target and a barrel used as a namespace, and changes nothing", () => {
    const dirty = project();
    fixStructure(dirty, true);
    writeFileSync(path.join(dirty, "new.ts"), "");
    expect(() => fixStructure(dirty, false)).toThrow("Commit or stash first");
    const taken = project({ "modules/shop/domain/orders/order.entity.ts": "export {};\n" });
    fixStructure(taken, true);
    expect(() => fixStructure(taken, false)).toThrow("already exists");
    const namespace = project({ "scripts/a.ts": 'import * as shop from "@/modules/shop";\nexport default shop;\n' });
    fixStructure(namespace, true);
    expect(() => fixStructure(namespace, false)).toThrow("without named imports");
    for (const root of [dirty, taken, namespace])
      expect(existsSync(path.join(root, "modules/shop/constants/sku.const.ts"))).toBe(true);
  });
});
