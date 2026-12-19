import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { UsageError } from "../shared/context";
import { LOCK } from "./lock";
import { approve, size } from "../shared/output";

const TARGETS = {
  build: "dist folders that Git ignores",
  reports: "coverage, mutation reports and leftovers of Stryker",
  packages: "node_modules; the next install downloads or links them again",
} as const;
type Target = keyof typeof TARGETS;
type Item = { root: string; target: Target; folder: string; bytes: number };
const SKIPPED = new Set([".git", ".agents", ".claude"]);

const git = (cwd: string, ...args: string[]) => spawnSync("git", args, { cwd, encoding: "utf8" });

function removable(folder: string, target: Target): boolean {
  const parent = path.dirname(folder);
  const name = path.basename(folder);
  if (git(parent, "ls-files", "--", name).stdout?.trim()) return false;
  return target !== "build" || git(parent, "check-ignore", "-q", name).status === 0;
}

function kindOf(parent: string, name: string): Target | undefined {
  if (name === "node_modules") return existsSync(path.join(parent, "package.json")) ? "packages" : undefined;
  if (name === "dist") return existsSync(path.join(parent, "package.json")) ? "build" : undefined;
  if (name === "coverage" || name === ".stryker-tmp") return "reports";
  return name === "mutation" && path.basename(parent) === "reports" ? "reports" : undefined;
}

function measure(folder: string): number {
  return readdirSync(folder, { withFileTypes: true }).reduce((total, entry) => {
    const full = path.join(folder, entry.name);
    return total + (entry.isDirectory() ? measure(full) : lstatSync(full).size);
  }, 0);
}

function find(root: string, folder = root): Item[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry): Item[] => {
    if (!entry.isDirectory() || SKIPPED.has(entry.name)) return [];
    const full = path.join(folder, entry.name);
    const target = kindOf(folder, entry.name);
    if (target) return removable(full, target) ? [{ root, target, folder: full, bytes: measure(full) }] : [];
    if (entry.name === "node_modules" || (full !== root && existsSync(path.join(full, LOCK)))) return [];
    return find(root, full);
  });
}

function projects(folder: string): string[] {
  const below = readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "node_modules" && !SKIPPED.has(entry.name))
    .flatMap((entry) => projects(path.join(folder, entry.name)));
  return existsSync(path.join(folder, LOCK)) ? [folder, ...below] : below;
}

const sum = (items: Item[]) => size(items.reduce((total, item) => total + item.bytes, 0)).padStart(9);

function show(items: Item[], chosen: Target[], base: string, roots: string[]): void {
  if (roots.length > 1)
    for (const root of roots)
      console.log(`${sum(items.filter((item) => item.root === root))}  ${path.relative(base, root) || "."}`);
  for (const target of chosen)
    console.log(`${sum(items.filter((item) => item.target === target))}  ${target.padEnd(9)} ${TARGETS[target]}`);
  console.log(`${sum(items)}  total`);
}

export async function clean(words: string[], options: { projects?: string; yes: boolean }): Promise<number> {
  const names = words.flatMap((word) => word.split(",")).filter(Boolean);
  const scan = names.includes("scan");
  const wanted = names.filter((name) => name !== "scan");
  const unknown = wanted.find((name) => name !== "all" && !(name in TARGETS));
  if (names.length === 0 || unknown)
    throw new UsageError(
      `Use: bokman clean [scan] <${Object.keys(TARGETS).join(" | ")} | all> [--projects <dir>] [--yes]`,
    );
  const chosen =
    wanted.length === 0 || wanted.includes("all") ? (Object.keys(TARGETS) as Target[]) : (wanted as Target[]);
  const base = path.resolve(options.projects ?? ".");
  if (!existsSync(base)) throw new UsageError(`${base} does not exist`);
  if (!options.projects && !existsSync(path.join(base, "package.json")))
    throw new UsageError("There is no package.json here; run it in a project, or use --projects <dir>");
  const roots = options.projects ? projects(base) : [base];
  const items = roots.flatMap((root) => find(root)).filter((item) => chosen.includes(item.target));
  show(items, chosen, base, roots);
  if (scan || items.length === 0) {
    console.log(scan ? "SCAN only; nothing was changed" : "CLEAN nothing to delete");
    return 0;
  }
  console.log(items.map((item) => `- ${path.relative(base, item.folder)}`).join("\n"));
  if (!(await approve("Delete these folders?", options.yes))) return 0;
  for (const { folder } of items) rmSync(folder, { recursive: true, force: true });
  console.log(`CLEANED ${sum(items).trim()}`);
  return 0;
}
