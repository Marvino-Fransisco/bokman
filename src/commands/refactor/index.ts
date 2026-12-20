import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { kebab } from "../../linter/place";
import { checkFolder } from "../check/check";
import { UsageError } from "../shared/context";
import { examine } from "../setup/doctor";
import { lineOf, outputOf } from "../shared/output";
import { Plan } from "../shared/plan";
import { sourceOf, toDisk } from "../../linter/layout";
import { addKernel, hasKernel, manager } from "../setup/setup";
import { type Analysis, analyze } from "./analysis";
import {
  activeScope,
  FOLDER,
  hasPlan,
  loadPlan,
  problemsOf,
  propose,
  refresh,
  save,
  savePlan,
  type RefactorPlan,
  type Scope,
} from "./plan";
import { type Difference, differences, general, record, type Recording, type Recordings, varies } from "./recorder";
import { endpointsOf, requireScenarios, storedScenarios, writeScenarios } from "./scenarios";
import { codeProblems, reason, workOf, workText } from "./work";

export type RefactorOptions = { check: boolean; node?: string };

const SHOWN = 40;
const TAIL = 25;
const VERBS = "start, analyze, plan, next, scenarios, baseline, verify, status, why";

function git(...args: string[]): string {
  const result = spawnSync("git", args, { encoding: "utf8" });
  if (result.status !== 0) throw new UsageError(result.stderr.trim() || `git ${args[0]} failed`);
  return result.stdout.trim();
}

const branchName = () => `${kebab(path.basename(git("rev-parse", "--show-toplevel")))}-bokman-refactor`;
const currentBranch = () => git("symbolic-ref", "--short", "HEAD");

function requireBranch(): void {
  const wanted = branchName();
  const current = currentBranch();
  if (current !== wanted)
    throw new UsageError(`This runs only on the branch ${wanted} (now ${current}); run bokman refactor start`);
}

function start(root: string): number {
  if (git("status", "--porcelain", "--", "."))
    throw new UsageError("Git has uncommitted changes; commit or stash them, then run bokman refactor start again");
  const branch = branchName();
  if (currentBranch() === branch) console.log(`✔ already on ${branch}`);
  else if (outputOf("git", ["show-ref", "--verify", `refs/heads/${branch}`]) !== undefined) {
    git("switch", "--quiet", branch);
    console.log(`✔ switched to ${branch}`);
  } else {
    git("switch", "--quiet", "-c", branch);
    console.log(`✔ created ${branch} from ${git("rev-parse", "--short", "HEAD")}`);
  }
  if (hasKernel(new Plan(root, true))) console.log("✔ the shared kernel is in place\nNext: bokman refactor analyze");
  else {
    addKernel(root, false);
    console.log("- commit, then bokman refactor analyze");
  }
  return 0;
}

function writeAnalysis(root: string, analysis: Analysis): void {
  const graph = { tables: analysis.tables, capabilities: analysis.capabilities, endpoints: analysis.endpoints };
  save(root, `${FOLDER}/graph.json`, `${JSON.stringify(graph, null, 2)}\n`);
  const plan = propose(root, analysis);
  const levels = [...new Set(plan.modules.map((module) => module.level))];
  const text = levels.map(
    (level) =>
      `Level ${level}: ${plan.modules
        .filter((module) => module.level === level)
        .map((module) => `${module.name} (${[...module.tables, ...module.capabilities].join(", ")})`)
        .join("; ")}`,
  );
  save(
    root,
    `${FOLDER}/levels.md`,
    `# Levels\n\nA module may start when the levels below it are done.\n\n${text.map((line) => `- ${line}`).join("\n")}\n`,
  );
  console.log(
    `ANALYZED ${analysis.tables.length} tables, ${analysis.capabilities.length} capabilities, ${analysis.endpoints.length} endpoints\n${text.join("\n")}`,
  );
  if (analysis.tables.length === 0)
    console.log("! no Drizzle, Prisma or TypeORM table was found, so there is nothing to order");
}

function makePlan(root: string, analysis: Analysis, check: boolean): number {
  if (check) {
    const problems = problemsOf(root, loadPlan(root), analysis);
    console.log(problems.length > 0 ? `PLAN FAILED\n${problems.map((item) => `- ${item}`).join("\n")}` : "PLAN OK");
    return problems.length > 0 ? 1 : 0;
  }
  const existed = hasPlan(root);
  const plan = existed ? loadPlan(root) : propose(root, analysis);
  if (existed) refresh(plan, analysis);
  savePlan(root, plan);
  const problems = problemsOf(root, plan, analysis);
  console.log(`${existed ? "PLAN updated" : "PLAN proposed"}: ${FOLDER}/plan.json with ${plan.modules.length} modules`);
  if (problems.length > 0) console.log(`Complete it:\n${problems.map((item) => `- ${item}`).join("\n")}`);
  console.log("Next: review the names and the tables of each module, then bokman refactor plan --check");
  return 0;
}

function requirePlan(root: string, analysis: Analysis): RefactorPlan {
  const plan = loadPlan(root);
  const problems = problemsOf(root, plan, analysis);
  if (problems.length > 0)
    throw new UsageError(`The plan is not valid:\n${problems.map((item) => `- ${item}`).join("\n")}`);
  return plan;
}

function next(root: string, analysis: Analysis): number {
  const plan = requirePlan(root, analysis);
  const active = plan.modules.find((module) => module.status === "active");
  const open = active?.slices.find((slice) => slice.status === "active");
  if (active && (open || active.slices.length === 0)) {
    console.log(
      `The ${open ? `slice '${open.name}' of ` : ""}module '${active.name}' is active; finish it with bokman refactor verify ${active.name}`,
    );
    return 1;
  }
  const module = active ?? plan.modules.find((item) => item.status === "pending");
  if (!module) {
    console.log(`Every module is done. Merge the branch, then delete the folder ${FOLDER}`);
    return 0;
  }
  module.status = "active";
  const slice = module.slices.find((item) => item.status === "pending");
  if (slice) slice.status = "active";
  savePlan(root, plan);
  const scope = activeScope(plan);
  const file = `${FOLDER}/work/${scope.name.replace("/", ".")}.md`;
  save(root, file, workText(scope, workOf(analysis, plan, scope), endpointsOf(analysis, scope)));
  console.log(
    `NEXT ${scope.name} (level ${module.level})\nWork list: ${file}\nNext: bokman refactor scenarios ${module.name}`,
  );
  return 0;
}

function scenarios(root: string, analysis: Analysis, name: string | undefined, check: boolean): number {
  const scope = activeScope(loadPlan(root), name);
  const endpoints = endpointsOf(analysis, scope);
  if (!check) {
    const written = writeScenarios(root, scope, endpoints);
    console.log(
      `SCENARIOS ${endpoints.length} endpoints, ${written} files written to ${FOLDER}/scenarios/${scope.name}`,
    );
    if (endpoints.length > 0)
      console.log(`Next: fill them in, then bokman refactor scenarios ${scope.module.name} --check`);
    return 0;
  }
  requireScenarios(root, scope, endpoints);
  console.log(`SCENARIOS OK: ${endpoints.length} endpoints`);
  return 0;
}

const fileOf = (scope: Scope, key: string) => `${FOLDER}/baselines/${scope.name}/${key}.json`;
const slugFrom = (key: string) => key.split("/")[0]!;

function compare(before: Recordings, after: Recordings): Map<string, Difference[]> {
  const found = new Map<string, Difference[]>();
  for (const [key, recording] of before) {
    const different = differences(recording, after.get(key));
    if (different.length > 0) found.set(key, different);
  }
  return found;
}

async function baseline(root: string, analysis: Analysis, name: string | undefined): Promise<number> {
  const plan = requirePlan(root, analysis);
  const scope = activeScope(plan, name);
  const files = requireScenarios(root, scope, endpointsOf(analysis, scope));
  console.log("Recording twice, to find the values that change on every run");
  const first = await record(root, plan, files);
  const second = await record(root, plan, files);
  const rules = [...compare(first, second)].flatMap(([key, items]) =>
    items.map((item) => `${slugFrom(key)}: ${general(item.path)}`),
  );
  const whole = rules.filter((rule) => /: (request|response|response\.status|response\.body|database)?$/.test(rule));
  if (whole.length > 0) {
    console.log(
      `BASELINE FAILED: these replies are different on every run, so they cannot be compared:\n${[...new Set(whole)].map((item) => `- ${item}`).join("\n")}\nFix the cause, or list the endpoint in ignoredEndpoints of ${FOLDER}/plan.json with a reason`,
    );
    return 1;
  }
  const added = [...new Set(rules)].filter((rule) => !scope.module.normalize.includes(rule)).sort();
  scope.module.normalize.push(...added);
  savePlan(root, plan);
  const folder = path.join(root, FOLDER, "baselines", scope.name);
  if (existsSync(folder)) rmSync(folder, { recursive: true });
  for (const [key, recording] of first) save(root, fileOf(scope, key), `${JSON.stringify(recording, null, 2)}\n`);
  console.log(`BASELINE ${first.size} scenarios written to ${FOLDER}/baselines/${scope.name}`);
  if (added.length > 0)
    console.log(
      `These values differ on every run and are not compared (normalize in ${FOLDER}/plan.json):\n${added.map((item) => `- ${item}`).join("\n")}`,
    );
  console.log(`Next: commit, then do ${FOLDER}/work/${scope.name.replace("/", ".")}.md`);
  return 0;
}

function readBaseline(root: string, scope: Scope): Recordings {
  const folder = path.join(root, FOLDER, "baselines", scope.name);
  const found: Recordings = new Map();
  if (!existsSync(folder)) return found;
  for (const slug of readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isDirectory()))
    for (const file of readdirSync(path.join(folder, slug.name)).filter((item) => item.endsWith(".json")))
      found.set(
        `${slug.name}/${file.slice(0, -5)}`,
        JSON.parse(readFileSync(path.join(folder, slug.name, file), "utf8")) as Recording,
      );
  return found;
}

async function behaviour(root: string, plan: RefactorPlan, scope: Scope): Promise<string[]> {
  const before = readBaseline(root, scope);
  const files = storedScenarios(root, scope);
  const keys = [...files].flatMap(([slug, file]) => file.scenarios.map((item) => `${slug}/${item.name}`));
  const missing = keys.filter((key) => !before.has(key));
  if (missing.length > 0)
    return [`no baseline for ${missing.join(", ")}; run bokman refactor baseline on the old code`];
  const lost = [...before.keys()].filter((key) => !keys.includes(key));
  if (lost.length > 0) return [`${lost.join(", ")} was recorded, but its scenario is gone`];
  const after = await record(root, plan, files);
  const show = (value: unknown) => (JSON.stringify(value) ?? "nothing").slice(0, 120);
  return [...compare(before, after)].flatMap(([key, items]) =>
    items
      .filter((item) => !varies(scope.module.normalize, slugFrom(key), item.path))
      .map((item) => `${key} ${item.path}: ${show(item.before)} -> ${show(item.after)}`),
  );
}

function testProblems(root: string): string[] {
  const script = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).scripts?.test;
  if (!script) return ["package.json has no test script"];
  const result = spawnSync(manager(root), ["run", "test"], { cwd: root, encoding: "utf8" });
  return result.status === 0 ? [] : `${result.stdout}${result.stderr}`.trim().split("\n").slice(-TAIL);
}

async function verify(root: string, analysis: Analysis, name: string | undefined): Promise<number> {
  const plan = requirePlan(root, analysis);
  const scope = activeScope(plan, name);
  const { module, slice } = scope;
  const last = !slice || module.slices.every((item) => item === slice || item.status === "done");
  const steps: [string, () => string[] | Promise<string[]>][] = [
    ["the module exists and the old code no longer writes its tables", () => codeProblems(analysis, plan, scope, last)],
    ["bokman check passes for the module", () => checkFolder(root, toDisk(`modules/${module.name}`, sourceOf(root)))],
    ["the tests pass", () => testProblems(root)],
    ["bokman doctor passes", async () => (await examine(root)).filter((item) => item.level === "fail").map(lineOf)],
    ["the behaviour matches the baseline", () => behaviour(root, plan, scope)],
  ];
  for (const [title, run] of steps) {
    const problems = await run();
    console.log(`${problems.length > 0 ? "✖" : "✔"} ${title}`);
    if (problems.length === 0) continue;
    console.log(
      problems
        .slice(0, SHOWN)
        .map((item) => `    ${item}`)
        .join("\n"),
    );
    if (problems.length > SHOWN) console.log(`    and ${problems.length - SHOWN} more`);
    console.log(`VERIFY FAILED ${scope.name}`);
    return 1;
  }
  if (slice) slice.status = "done";
  if (last) module.status = "done";
  savePlan(root, plan);
  console.log(`VERIFY OK: ${scope.name} is done\nNext: commit, then bokman refactor next`);
  return 0;
}

function status(root: string): number {
  const plan = loadPlan(root);
  const done = plan.modules.filter((module) => module.status === "done").length;
  console.log(`STATUS ${done} of ${plan.modules.length} modules done`);
  for (const module of plan.modules) {
    const slices =
      module.slices.length > 0 ? `: ${module.slices.map((slice) => `${slice.name} [${slice.status}]`).join(", ")}` : "";
    console.log(`  ${module.level}  ${module.name} [${module.status}]${slices}`);
  }
  return 0;
}

function why(analysis: Analysis, file: string | undefined, node: string | undefined): number {
  if (!file || !node) throw new UsageError("Use: bokman refactor why <file> --node <table or capability>");
  if (![...analysis.tables, ...analysis.capabilities].some((item) => item.id === node))
    throw new UsageError(`${node} is not a table or capability of this project`);
  if (!analysis.project.modules.has(file)) throw new UsageError(`${file} is not a source file of this project`);
  const route = reason(analysis, file, node);
  console.log(route ? route.join("\n  -> ") : `${file} does not reach ${node}`);
  return route ? 0 : 1;
}

export async function refactor(
  verb: string | undefined,
  name: string | undefined,
  options: RefactorOptions,
): Promise<number> {
  const root = path.resolve(".");
  if (!existsSync("package.json")) throw new UsageError("There is no package.json here");
  if (verb === "start") return start(root);
  if (verb === "status") return status(root);
  if (!verb || !VERBS.split(", ").includes(verb)) throw new UsageError(`Use: bokman refactor <${VERBS}>`);
  requireBranch();
  const analysis = analyze(root);
  if (verb === "analyze") writeAnalysis(root, analysis);
  if (verb === "analyze") return 0;
  if (verb === "plan") return makePlan(root, analysis, options.check);
  if (verb === "next") return next(root, analysis);
  if (verb === "scenarios") return scenarios(root, analysis, name, options.check);
  if (verb === "baseline") return baseline(root, analysis, name);
  if (verb === "verify") return verify(root, analysis, name);
  return why(analysis, name, options.node);
}
