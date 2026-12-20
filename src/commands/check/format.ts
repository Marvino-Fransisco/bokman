import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { UsageError } from "../shared/context";

const CONFIG = /^(\.prettierrc(\..+)?|prettier\.config\.[cm]?[jt]s)$/;
const PATTERNS = ["**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}", "!**/{dist,migrations}/**"];

const hasConfig = (target: string) => readdirSync(target).some((name) => CONFIG.test(name));
const binary = (target: string) => path.join(target, "node_modules", ".bin", "prettier");
const run = (target: string, mode: string) =>
  spawnSync(binary(target), [mode, "--log-level", "warn", "--no-error-on-unmatched-pattern", ...PATTERNS], {
    cwd: target,
    encoding: "utf8",
  });

export async function format(directory: string): Promise<number> {
  const target = path.resolve(directory);
  if (!existsSync(binary(target)))
    throw new UsageError("Prettier is not installed here; add it with: bun add -d --exact prettier");
  if (!hasConfig(target))
    throw new UsageError('This project has no Prettier config; start with .prettierrc.json: { "printWidth": 100 }');
  const result = run(target, "--write");
  if (result.status === 0) await (await import("./check")).space(target);
  else console.error(result.stderr.trim());
  console.log(`FORMAT ${result.status === 0 ? "OK" : "FAILED"}`);
  return result.status === 0 ? 0 : 1;
}

export function unformatted(target: string): string[] {
  if (!hasConfig(target)) return [];
  if (!existsSync(binary(target))) return ["Prettier is configured but not installed"];
  const result = spawnSync(
    binary(target),
    ["--list-different", "--log-level", "error", "--no-error-on-unmatched-pattern", ...PATTERNS],
    { cwd: target, encoding: "utf8" },
  );
  return `${result.stdout}${result.stderr}`.split("\n").filter(Boolean);
}
