import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { clean } from "../src/commands/setup/clean";
import { componentIds, parseComponents, parseModes } from "../src/commands/setup/components";
import { examine } from "../src/commands/setup/doctor";
import { Plan } from "../src/commands/shared/plan";
import { setup } from "../src/commands/setup/setup";
import { uninstall } from "../src/commands/setup/uninstall";
import bokmanForPi from "../src/pi";

const base = mkdtempSync(path.join(tmpdir(), "bokman-lifecycle-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));

const git = (root: string, ...args: string[]) =>
  spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: root, encoding: "utf8" });
const read = (root: string, file: string) => readFileSync(path.join(root, file), "utf8");
function project(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(base, "project-"));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }
  git(root, "init", "-q");
  git(root, "add", "-A");
  git(root, "commit", "-q", "-m", "start");
  return root;
}
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
const existing = () =>
  project({
    "package.json": json({ name: "shop", scripts: { test: "bun test" } }),
    "CLAUDE.md": "# Mine\n",
    ".claude/settings.json": json({
      model: "mine",
      hooks: { Stop: [{ hooks: [{ type: "command", command: "mine" }] }] },
    }),
    "src/a.ts": "export const a = 1;\n",
  });
const everything = {
  components: componentIds.filter((item) => item !== "database"),
  dryRun: false,
  install: false,
  hooks: false,
};

describe("setup and uninstall", () => {
  test("uninstall gives an existing project back as it was", async () => {
    const root = existing();
    setup({ target: root, ...everything, modes: parseModes("sonar=strict") });
    expect(read(root, "eslint.config.mjs")).toContain('architecture: "report",\n  sonar: "strict"');
    expect(read(root, ".claude/settings.json")).toContain("guard");
    expect(read(root, ".codex/hooks.json")).toContain("check --hook");
    expect(read(root, ".mcp.json")).toContain("mcp-debugger");
    expect(read(root, ".pi/extensions/bokman.js")).toContain("bokman/pi");
    expect(JSON.parse(read(root, ".pi-lens.json"))).toEqual({ autofix: { enabled: false } });
    expect(await uninstall(root, { only: [], yes: true, dryRun: false })).toBe(0);
    expect(git(root, "status", "--porcelain").stdout).toBe("");
  });

  test("uninstall keeps edited skills and files, and can remove one component", async () => {
    const root = existing();
    setup({ target: root, ...everything });
    await uninstall(root, { only: ["debugger"], yes: true, dryRun: false });
    expect(existsSync(path.join(root, ".mcp.json"))).toBe(false);
    expect(existsSync(path.join(root, "eslint.config.mjs"))).toBe(true);
    const skill = ".agents/skills/testing/SKILL.md";
    writeFileSync(path.join(root, skill), "mine\n");
    writeFileSync(path.join(root, "eslint.config.mjs"), `${read(root, "eslint.config.mjs")}// mine\n`);
    await uninstall(root, { only: [], yes: true, dryRun: false });
    expect(read(root, skill)).toBe("mine\n");
    expect(existsSync(path.join(root, "eslint.config.mjs"))).toBe(true);
    expect(existsSync(path.join(root, ".agents/skills/scaffold"))).toBe(false);
  });

  test("without a terminal nothing is removed unless --yes is given", async () => {
    const root = existing();
    setup({ target: root, ...everything });
    const before = git(root, "status", "--porcelain").stdout;
    expect(uninstall(root, { only: [], yes: false, dryRun: false })).rejects.toThrow("Nothing was changed");
    expect(git(root, "status", "--porcelain").stdout).toBe(before);
  });

  test("setup changes the modes and replaces edited skills only when asked", () => {
    const root = existing();
    setup({ target: root, ...everything });
    const skill = path.join(root, ".agents/skills/testing/SKILL.md");
    writeFileSync(skill, "mine\n");
    setup({ target: root, ...everything, mode: "strict" });
    expect(readFileSync(skill, "utf8")).toBe("mine\n");
    expect(read(root, "eslint.config.mjs").match(/"strict"/g)).toHaveLength(3);
    setup({ target: root, ...everything, replaceSkills: true });
    expect(readFileSync(skill, "utf8")).toContain("name: testing");
  });

  test("unknown components and modes are named", () => {
    expect(() => parseComponents("rules,nope")).toThrow("'nope' is not a component");
    expect(() => parseModes("sonar=hard")).toThrow("'sonar=hard' is not a mode");
  });
});

describe("pi", () => {
  test("uninstall keeps the pi-lens setting of the project", async () => {
    const root = project({ "package.json": "{}\n", ".pi-lens.json": json({ autofix: { enabled: true } }) });
    setup({ target: root, ...everything });
    await uninstall(root, { only: ["pi"], yes: true, dryRun: false });
    expect(existsSync(path.join(root, ".pi"))).toBe(false);
    expect(JSON.parse(read(root, ".pi-lens.json"))).toEqual({ autofix: { enabled: true } });
  });

  test("the extension blocks secrets and continues once when the check fails", async () => {
    const handlers = new Map<string, (event: never, context: undefined) => Promise<unknown>>();
    const calls: string[][] = [];
    const pi = {
      on: (name: string, handler: (event: never, context: undefined) => Promise<unknown>) => {
        handlers.set(name, handler);
      },
      exec: async (command: string, args: string[]) => {
        calls.push([command, ...args]);
        return { code: 2, stdout: "", stderr: "BKM011 here" };
      },
    };
    bokmanForPi(pi, "/project");
    const send = (name: string, event: object) => handlers.get(name)!(event as never, undefined);
    expect(await send("tool_call", { toolName: "read", input: { path: ".env" } })).toMatchObject({ block: true });
    expect(await send("tool_call", { toolName: "read", input: { path: "a.ts" } })).toBeUndefined();
    await send("before_agent_start", { messageType: "user" });
    const first = (await send("agent_before_settle", { entries: ["mine"] })) as {
      continue: boolean;
      entries: unknown[];
    };
    expect(first.continue).toBe(true);
    expect(JSON.stringify(first.entries)).toContain("BKM011 here");
    expect(first.entries[0]).toBe("mine");
    expect(await send("agent_before_settle", { entries: [] })).toBeUndefined();
    expect(calls).toHaveLength(1);
  });
});

describe("doctor", () => {
  test("names what is missing and how to repair it", async () => {
    const root = existing();
    const fresh = await examine(root);
    expect(fresh.find((item) => item.level === "fail")?.hint).toBe("bokman setup");
    setup({ target: root, ...everything });
    rmSync(path.join(root, ".agents/skills/scaffold"), { recursive: true });
    new Plan(root, false).json(".claude/settings.json", (value) => {
      delete value.hooks.PreToolUse;
    });
    const failed = (await examine(root)).filter((item) => item.level === "fail").map((item) => item.text);
    expect(failed).toContain("Missing from .agents/skills: scaffold");
    expect(failed).toContain(".claude/settings.json does not run the .env guard");
    expect(failed).toContain("bokman is not installed in node_modules");
  });
});

describe("clean", () => {
  test("deletes only what Git does not track and can be made again", async () => {
    const root = project({
      "package.json": "{}\n",
      ".gitignore": "/dist\ncoverage\nnode_modules\n",
      "packages/a/package.json": "{}\n",
      "packages/a/dist/kept.js": "tracked\n",
    });
    for (const file of ["dist/a.js", "coverage/a.txt", "node_modules/a/index.js", "src/dist/mine.txt"]) {
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), "x");
    }
    await clean(["scan"], { projects: root, yes: true });
    expect(existsSync(path.join(root, "dist"))).toBe(true);
    process.chdir(root);
    await clean(["build", "reports"], { yes: true });
    process.chdir(import.meta.dirname);
    for (const file of ["dist", "coverage"]) expect(existsSync(path.join(root, file))).toBe(false);
    for (const file of ["packages/a/dist/kept.js", "node_modules/a/index.js", "src/dist/mine.txt"])
      expect(existsSync(path.join(root, file))).toBe(true);
    expect(clean(["everything"], { yes: true })).rejects.toThrow("Use: bokman clean");
  });
});
