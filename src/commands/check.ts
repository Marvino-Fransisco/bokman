import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { ESLint } from "eslint";
import { unformatted } from "./format";

const CONFIG = /^eslint\.config\.[cm]?[jt]s$/;

async function load(target: string, fixes = false): Promise<ESLint> {
  const { readdirSync } = await import("node:fs");
  if (readdirSync(target).some((name) => CONFIG.test(name))) return new ESLint({ cwd: target, fix: fixes });
  const { default: bokman } = await import("../index");
  return new ESLint({
    cwd: target,
    fix: fixes,
    overrideConfigFile: true,
    overrideConfig: bokman({ root: target, architecture: "report", sonar: "report", style: "report" }),
  });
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

function types(target: string): string {
  const compiler = path.join(target, "node_modules", ".bin", "tsc");
  if (!existsSync(compiler) || !existsSync(path.join(target, "tsconfig.json"))) return "";
  const result = spawnSync(compiler, ["--noEmit", "--incremental", "false"], { cwd: target, encoding: "utf8" });
  return result.status === 0 ? "" : `${result.stdout}${result.stderr}`.trim() || "tsc failed";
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
