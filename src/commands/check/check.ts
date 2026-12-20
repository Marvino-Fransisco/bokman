import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { ESLint } from "eslint";
import type { Group } from "../setup/components";
import { SPACING } from "../../linter/spacing";
import { unformatted } from "./format";
import { isFrontend } from "../add/frontend";

const CONFIG = /^eslint\.config\.[cm]?[jt]s$/;

async function presetFor(target: string) {
  const { default: bokman, react } = await import("../..");
  return isFrontend(target) ? react : bokman;
}

async function ownEslint(target: string): Promise<typeof ESLint> {
  try {
    const file = createRequire(path.join(target, "package.json")).resolve("eslint");
    const module = await import(pathToFileURL(file).href);
    return module.ESLint ?? module.default.ESLint;
  } catch {
    return ESLint;
  }
}

async function load(target: string, fixes: ESLint.Options["fix"] = false): Promise<ESLint> {
  const { readdirSync } = await import("node:fs");
  if (readdirSync(target).some((name) => CONFIG.test(name)))
    return new (await ownEslint(target))({ cwd: target, fix: fixes });
  const preset = await presetFor(target);
  return new ESLint({
    cwd: target,
    fix: fixes,
    overrideConfigFile: true,
    overrideConfig: preset({ root: target, architecture: "report", sonar: "report", style: "report" }),
  });
}

export async function space(target: string): Promise<void> {
  const eslint = await load(target, ({ ruleId }) => ruleId === SPACING);

  await ESLint.outputFixes(await eslint.lintFiles(["."]));
}

export async function fix(directory: string): Promise<number> {
  const target = path.resolve(directory);
  const eslint = await load(target, true);
  const results = await eslint.lintFiles(["."]);
  await ESLint.outputFixes(results);
  const changed = results.filter((result) => result.output !== undefined).length;
  console.log(`FIXED ${changed} files; run the type check and the tests, then bokman check`);
  return 0;
}

export type Counts = Record<Group, number>;

const groupOf = (rule: string): Group =>
  /^bokman\/(bkm|bku|ca)/.test(rule)
    ? "architecture"
    : /^bokman\/s\d|no-empty|no-magic|^max-|no-unused-vars/.test(rule)
      ? "sonar"
      : "style";

export async function measure(target: string): Promise<Counts> {
  const preset = await presetFor(target);
  const modes = { architecture: "report", sonar: "report", style: "report" } as const;
  const eslint = new ESLint({
    cwd: target,
    overrideConfigFile: true,
    overrideConfig: preset({ root: target, ...modes }),
  });
  const counts: Counts = { architecture: 0, sonar: 0, style: 0 };
  for (const { messages } of await eslint.lintFiles(["."]))
    for (const { ruleId } of messages) counts[groupOf(ruleId ?? "")] += 1;
  return counts;
}

function types(target: string): string {
  const compiler = path.join(target, "node_modules", ".bin", "tsc");
  if (!existsSync(compiler) || !existsSync(path.join(target, "tsconfig.json"))) return "";
  const next = path.join(target, "node_modules", ".bin", "next");
  if (existsSync(next) && !existsSync(path.join(target, ".next", "types")))
    spawnSync(next, ["typegen"], { cwd: target, encoding: "utf8" });
  const result = spawnSync(compiler, ["--noEmit", "--incremental", "false"], { cwd: target, encoding: "utf8" });
  return result.status === 0 ? "" : `${result.stdout}${result.stderr}`.trim() || "tsc failed";
}

export async function checkFolder(target: string, folder: string): Promise<string[]> {
  const eslint = await load(target);
  const results = ESLint.getErrorResults(await eslint.lintFiles([folder]));
  const found = results.flatMap((result) =>
    result.messages.map((item) => `${path.relative(target, result.filePath)}:${item.line} ${item.message}`),
  );
  const compiler = types(target);
  return [...found, ...(compiler ? compiler.split("\n") : [])];
}

export async function check(directory: string, hook: boolean): Promise<number> {
  const target = path.resolve(directory);
  if (hook && JSON.parse(readFileSync(0, "utf8") || "{}").stop_hook_active) return 0;
  const eslint = await load(target);
  const results = await eslint.lintFiles(["."]);
  const errors = results.reduce((total, result) => total + result.errorCount, 0);
  const warnings = results.reduce((total, result) => total + result.warningCount, 0);
  const compiler = types(target);
  const layout = unformatted(target);
  const format =
    layout.length > 0 ? `Not formatted, run bokman format:\n${layout.map((file) => `  ${file}`).join("\n")}` : "";
  const shown = hook ? ESLint.getErrorResults(results) : results;
  const output = [await (await eslint.loadFormatter("stylish")).format(shown), compiler, format]
    .filter(Boolean)
    .join("\n");
  const failed = errors > 0 || compiler !== "" || format !== "";
  if (hook) {
    if (failed) console.error(output);
    return failed ? 2 : 0;
  }
  if (output) console.log(output);
  console.log(
    `CHECK ${failed ? "FAILED" : "OK"}: ${errors} errors, ${warnings} warnings, types ${compiler ? "failed" : "ok"}, format ${format ? "failed" : "ok"}`,
  );
  return failed ? 1 : 0;
}
