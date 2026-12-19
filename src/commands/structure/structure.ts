import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { plural } from "../../linter/place";
import { UsageError } from "../shared/context";
import { Project } from "./imports";
import { propose } from "./propose";

const PLAN = "bokman.structure.json";

export type StructurePlan = { moves: Record<string, string>; remove: string[]; review: Record<string, string> };

function git(root: string, ...args: string[]): string {
  const result = spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) throw new UsageError(result.stderr.trim() || `git ${args[0]} failed`);
  return result.stdout;
}

const tracked = (root: string) => git(root, "ls-files", "-z").split("\0").filter(Boolean);
const sources = (files: string[]) =>
  files.filter((file) => /\.ts$/.test(file) && !/(^|\/)(node_modules|dist|migrations)\//.test(file));

function expandMoves(plan: StructurePlan, files: string[]): Map<string, string> {
  const moves = new Map<string, string>();
  for (const [from, to] of Object.entries(plan.moves)) {
    if (from.endsWith("/")) {
      if (!to.endsWith("/")) throw new UsageError(`The folder ${from} must move to a folder`);
      files.filter((file) => file.startsWith(from)).forEach((file) => moves.set(file, to + file.slice(from.length)));
    } else if (from !== to) moves.set(from, to);
  }
  return moves;
}

function validate(
  root: string,
  files: string[],
  moves: Map<string, string>,
  removed: Set<string>,
  project: Project,
): void {
  const known = new Set(files);
  const taken = new Map<string, string>();
  for (const [from, to] of moves) {
    if (!known.has(from)) throw new UsageError(`${from} is in the plan but not in Git`);
    if (path.posix.normalize(to) !== to || to.startsWith("../") || path.isAbsolute(to))
      throw new UsageError(`${to} is not a path inside the project`);
    if (taken.has(to)) throw new UsageError(`${from} and ${taken.get(to)} both move to ${to}`);
    if (existsSync(path.join(root, to)) && !moves.has(to) && !removed.has(to))
      throw new UsageError(`${to} already exists`);
    if (moves.has(to)) throw new UsageError(`${to} is both a source and a target`);
    taken.set(to, from);
  }
  for (const file of removed) {
    if (!project.modules.get(file)?.barrel)
      throw new UsageError(`${file} can only be removed when it contains nothing but re-exports`);
    if (moves.has(file)) throw new UsageError(`${file} is both moved and removed`);
  }
}

function prune(root: string, directory: string): void {
  let current = directory;
  while (
    current !== "." &&
    existsSync(path.join(root, current)) &&
    readdirSync(path.join(root, current)).every((name) => name === ".DS_Store")
  ) {
    if (readdirSync(path.join(root, current)).length > 0) return;
    rmdirSync(path.join(root, current));
    current = path.posix.dirname(current);
  }
}

function apply(root: string, plan: StructurePlan, files: string[]): void {
  const project = new Project(root, sources(files));
  const moves = expandMoves(plan, files);
  const removed = new Set(plan.remove);
  validate(root, files, moves, removed, project);
  const contents = new Map<string, string>();
  for (const [file, module] of project.modules) {
    if (removed.has(file)) continue;
    const text = project.rewrite(file, moves, removed);
    if (text !== module.text) contents.set(moves.get(file) ?? file, text);
  }
  for (const [from, to] of moves) {
    mkdirSync(path.dirname(path.join(root, to)), { recursive: true });
    git(root, "mv", from, to);
  }
  for (const file of removed) git(root, "rm", "-q", file);
  for (const [file, text] of contents) writeFileSync(path.join(root, file), text);
  for (const file of [...moves.keys(), ...removed]) prune(root, path.posix.dirname(file));
  console.log(`MOVED ${moves.size} files, removed ${removed.size} barrels, updated imports in ${contents.size} files`);
}

function list(title: string, entries: Record<string, string>): void {
  if (Object.keys(entries).length > 0)
    console.log(
      `${title}\n${Object.entries(entries)
        .map(([file, reason]) => `  ${file}: ${reason}`)
        .join("\n")}`,
    );
}

export function fixStructure(directory: string, planOnly: boolean): number {
  const root = path.resolve(directory);
  const files = tracked(root);
  const file = path.join(root, PLAN);
  if (planOnly) {
    if (existsSync(file)) throw new UsageError(`${PLAN} already exists; edit it, or delete it for a new proposal`);
    const plan = propose(new Project(root, sources(files)), (word) => plural(word, {}));
    writeFileSync(file, JSON.stringify(plan, null, 2) + "\n");
    console.log(
      `PLAN ${Object.keys(plan.moves).length} moves and ${plan.remove.length} barrels to remove, written to ${PLAN}`,
    );
    list("Check by hand:", plan.review);
    console.log(`Next: edit ${PLAN}, then run bokman fix structure on a clean Git tree`);
    return 0;
  }
  if (!existsSync(file)) throw new UsageError(`Run bokman fix structure --plan first and review ${PLAN}`);
  const dirty = git(root, "status", "--porcelain", "--", ".")
    .split("\n")
    .filter((line) => line && !line.endsWith(PLAN));
  if (dirty.length > 0) throw new UsageError(`Commit or stash first; the Git tree has changes:\n${dirty.join("\n")}`);
  const plan = JSON.parse(readFileSync(file, "utf8")) as StructurePlan;
  apply(root, plan, files);
  list("Check by hand:", plan.review);
  console.log(
    `Next: update paths in configuration files, then run the type check, the tests and bokman check; delete ${PLAN} when you are done`,
  );
  return 0;
}
