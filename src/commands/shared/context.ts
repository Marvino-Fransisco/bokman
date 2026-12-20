import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const packageRoot = (() => {
  let directory = path.dirname(fileURLToPath(import.meta.url));
  while (!existsSync(path.join(directory, "src", "templates", "project", "tsconfig.json"))) {
    const parent = path.dirname(directory);
    if (parent === directory)
      throw new Error("bokman is not installed completely: the src/templates folder is missing");
    directory = parent;
  }
  return directory;
})();

export const version: string = JSON.parse(readFileSync(path.join(packageRoot, "package.json"), "utf8")).version;

export function packageSpec(target: string): string {
  if (packageRoot.split(path.sep).includes("node_modules")) return `^${version}`;
  return `file:${path.relative(target, packageRoot) || "."}`;
}

export class UsageError extends Error {}
