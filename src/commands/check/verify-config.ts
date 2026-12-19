import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { secretIn } from "../../linter/secrets";
import { isSecretEnvPath } from "./guard";

const SCANNED = /\.(json|jsonc|ya?ml|toml|ini|[cm]?[jt]sx?)$|^Dockerfile|^\.env\.(example|sample|template|dist)$/;
const SKIPPED = new Set(["node_modules", "dist", "build", "coverage", ".git", "tests"]);
const PLACEHOLDER = /:\/\/[^/\s:@]+:(\$\{[^}]*\}|<[^>]*>|password|postgres|changeme|secret|local)@/i;

function scan(root: string, directory: string, problems: string[]): void {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED.has(entry.name)) scan(root, full, problems);
      continue;
    }
    if (!entry.isFile() || !SCANNED.test(entry.name)) continue;
    readFileSync(full, "utf8")
      .split("\n")
      .forEach((line, index) => {
        const found = secretIn(line);
        if (found && !PLACEHOLDER.test(line))
          problems.push(`CFG001 ${path.relative(root, full)}:${index + 1} ${found}`);
      });
  }
}

export function verifyConfig(directory: string): number {
  const root = path.resolve(directory);
  const problems: string[] = [];
  const tracked = spawnSync("git", ["ls-files"], { cwd: root, encoding: "utf8" });
  if (tracked.status === 0)
    tracked.stdout
      .split("\n")
      .filter(isSecretEnvPath)
      .forEach((file) => problems.push(`CFG002 ${file} An environment file is tracked by Git.`));
  scan(root, root, problems);
  if (problems.length > 0)
    console.log(
      `${problems.join("\n")}\nMove each value to the environment, read it through typed options and rotate what was committed.`,
    );
  console.log(`CONFIG ${problems.length > 0 ? "FAILED" : "OK"}: ${problems.length} problems`);
  return problems.length > 0 ? 1 : 0;
}
