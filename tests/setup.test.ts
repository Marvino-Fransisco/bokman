import { afterAll, describe, expect, test } from "bun:test";
import { ESLint } from "eslint";
import { existsSync, lstatSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { addModule } from "../src/commands/module";
import { setup } from "../src/commands/setup";
import bokman from "../src/index";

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
    for (const [name, aggregate] of [["billing", "invoice"], ["order", "order"], ["price-list", "price-category"]] as const) addModule({ target: root, name, aggregate, dryRun: false });
    const eslint = new ESLint({ cwd: root, overrideConfigFile: true, overrideConfig: bokman({ root }) });
    const results = await eslint.lintFiles(["."]);
    expect(results.length).toBeGreaterThan(40);
    expect(results.flatMap((result) => result.messages.map((message) => `${path.relative(root, result.filePath)}:${message.line} ${message.message}`))).toEqual([]);
    expect(read(root, "eslint.config.mjs")).toContain('architecture: "strict"');
  });

  test("an existing project keeps its files and starts in report mode", () => {
    const root = project({ "package.json": '{"name":"shop","scripts":{"lint":"mine"}}', "CLAUDE.md": "# Mine\n", "AGENTS.md": "# Team\n" });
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

  test("a dry run writes nothing", () => {
    const target = path.join(base, "missing");
    run(target, { dryRun: true });
    expect(existsSync(target)).toBe(false);
  });
});
