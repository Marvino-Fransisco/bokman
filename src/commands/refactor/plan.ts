import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { kebab } from "../../linter/place";
import { UsageError } from "../shared/context";
import { type Analysis, components } from "./analysis";

export type Status = "pending" | "active" | "done";
export type Slice = { name: string; status: Status; tables: string[]; capabilities: string[] };
export type PlanModule = {
  name: string;
  level: number;
  status: Status;
  tables: string[];
  capabilities: string[];
  dependsOn: string[];
  normalize: string[];
  ignoredEndpoints: Record<string, string>;
  writeExceptions: Record<string, string>;
  slices: Slice[];
};
export type Edge = { from: string; to: string; reason: string };
export type Database = { image: string; variable: string; migrate: string; seed: string };
export type RefactorPlan = {
  start: string;
  portVariable: string;
  environment: Record<string, string>;
  database: Database | null;
  ignoredEdges: Edge[];
  extraEdges: Edge[];
  modules: PlanModule[];
};
export type Scope = {
  module: PlanModule;
  slice: Slice | undefined;
  tables: string[];
  capabilities: string[];
  name: string;
};

export const FOLDER = "refactor";
const PLAN = `${FOLDER}/plan.json`;
const NAME = /^[a-z][a-z0-9-]*$/;

export function save(root: string, file: string, text: string): void {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  writeFileSync(path.join(root, file), text);
}
export const savePlan = (root: string, plan: RefactorPlan) => save(root, PLAN, `${JSON.stringify(plan, null, 2)}\n`);
export function loadPlan(root: string): RefactorPlan {
  if (!existsSync(path.join(root, PLAN))) throw new UsageError(`There is no ${PLAN}; run bokman refactor plan first`);
  const plan = JSON.parse(readFileSync(path.join(root, PLAN), "utf8")) as RefactorPlan;
  for (const part of plan.modules.flatMap((module) => [module, ...module.slices])) {
    part.tables ??= [];
    part.capabilities ??= [];
  }
  return plan;
}
const nodesOf = (part: Pick<Slice, "tables" | "capabilities">) => [...part.tables, ...part.capabilities];
export const hasPlan = (root: string) => existsSync(path.join(root, PLAN));

const singular = (word: string) =>
  word
    .replace(/ies$/, "y")
    .replace(/(ss|x|z|ch|sh)es$/, "$1")
    .replace(/([^s])s$/, "$1");

function dependencies(plan: RefactorPlan, analysis: Analysis): Map<string, string[]> {
  const owner = new Map(plan.modules.flatMap((module) => nodesOf(module).map((node) => [node, module.name] as const)));
  const ignored = new Set(plan.ignoredEdges.map((edge) => `${edge.from}>${edge.to}`));
  const edges = [
    ...analysis.tables.flatMap((table) => table.references.map((to) => ({ from: table.id, to }))),
    ...plan.extraEdges,
  ].filter((edge) => !ignored.has(`${edge.from}>${edge.to}`));
  return new Map(
    plan.modules.map((module) => [
      module.name,
      [
        ...new Set(
          edges.filter((edge) => owner.get(edge.from) === module.name).flatMap((edge) => owner.get(edge.to) ?? []),
        ),
      ]
        .filter((name) => name !== module.name)
        .sort(),
    ]),
  );
}

export function refresh(plan: RefactorPlan, analysis: Analysis): string[][] {
  const needs = dependencies(plan, analysis);
  const groups = components([...needs.keys()].sort(), (name) => needs.get(name) ?? []);
  const level = new Map<string, number>();
  for (const group of groups) {
    const below = group.flatMap((name) => needs.get(name)!).filter((name) => !group.includes(name));
    group.forEach((name) => level.set(name, Math.max(-1, ...below.map((item) => level.get(item)!)) + 1));
  }
  for (const module of plan.modules) {
    module.dependsOn = needs.get(module.name)!;
    module.level = level.get(module.name)!;
  }
  plan.modules.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
  return groups.filter((group) => group.length > 1);
}

function moduleNames(analysis: Analysis): Map<string, string[]> {
  const byId = new Map(analysis.tables.map((table) => [table.id, table]));
  const group = new Map<string, string>();
  for (const items of components([...byId.keys()], (id) => byId.get(id)!.references))
    items.forEach((id) => group.set(id, items[0]!));
  for (const table of analysis.tables) {
    const parent = table.references.find((id) => kebab(table.id).startsWith(`${singular(kebab(id))}-`));
    if (!parent) continue;
    const from = group.get(table.id)!;
    group.forEach((value, id) => value === from && group.set(id, group.get(parent)!));
  }
  const result = new Map<string, string[]>();
  for (const [id, key] of group) result.set(key, [...(result.get(key) ?? []), id].sort());
  return new Map([...result].map(([key, ids]) => [singular(kebab(key)), ids]));
}

function detect(root: string, analysis: Analysis): Pick<RefactorPlan, "start" | "database"> {
  const file = path.join(root, "package.json");
  const scripts: Record<string, string> = existsSync(file)
    ? (JSON.parse(readFileSync(file, "utf8")).scripts ?? {})
    : {};
  const command = (pattern: RegExp) => {
    const name = Object.keys(scripts).find((item) => pattern.test(item));
    return name ? `bun run ${name}` : "";
  };
  const variables = [...analysis.project.modules.values()].flatMap((module) =>
    [
      ...module.text.matchAll(
        /\b([A-Z][A-Z0-9_]*(?:DATABASE|POSTGRES|DB|PG)[A-Z0-9_]*|(?:DATABASE|POSTGRES|DB|PG)[A-Z0-9_]*)\b/g,
      ),
    ].map((match) => match[1]!),
  );
  const variable = variables.find((name) => /UR[LI]$/.test(name) && !/TEST/.test(name)) ?? "DATABASE_URL";
  const database =
    analysis.tables.length === 0
      ? null
      : { image: "postgres:18", variable, migrate: command(/migrate/), seed: command(/seed/) };
  return { start: command(/^start$/) || command(/^dev$/), database };
}

export function propose(root: string, analysis: Analysis): RefactorPlan {
  const plan: RefactorPlan = {
    ...detect(root, analysis),
    portVariable: "PORT",
    environment: {},
    ignoredEdges: [],
    extraEdges: [],
    modules: [],
  };
  const empty = (name: string): PlanModule => ({
    name,
    level: 0,
    status: "pending",
    tables: [],
    capabilities: [],
    dependsOn: [],
    normalize: [],
    ignoredEndpoints: {},
    writeExceptions: {},
    slices: [],
  });
  plan.modules = [...moduleNames(analysis)].map(([name, tables]) => ({ ...empty(name), tables }));
  for (const { id } of analysis.capabilities) {
    const taken = plan.modules.some((module) => module.name === id);
    plan.modules.push({ ...empty(taken ? `${id}-adapter` : id), capabilities: [id] });
  }
  refresh(plan, analysis);
  return plan;
}

function sliceProblems(module: PlanModule): string[] {
  if (module.slices.length === 0) return [];
  const label = `module '${module.name}'`;
  const own = nodesOf(module);
  const members = module.slices.flatMap(nodesOf);
  const open = module.slices.findIndex((slice) => slice.status !== "done");
  return [
    ...module.slices
      .filter((slice) => !NAME.test(slice.name))
      .map((slice) => `${label}: the slice '${slice.name}' needs a kebab-case name`),
    ...module.slices
      .filter((slice) => nodesOf(slice).length === 0)
      .map((slice) => `${label}: the slice '${slice.name}' has no tables or capabilities`),
    ...own.filter((node) => !members.includes(node)).map((node) => `${label}: '${node}' is in no slice`),
    ...members
      .filter((node) => !own.includes(node))
      .map((node) => `${label}: '${node}' is in a slice but not in the module`),
    ...members
      .filter((table, index) => members.indexOf(table) !== index)
      .map((table) => `${label}: '${table}' is in two slices`),
    ...(open >= 0 && module.slices.slice(open + 1).some((slice) => slice.status !== "pending")
      ? [`${label}: slices run in the order they are listed`]
      : []),
    ...(module.status === "done" && open >= 0 ? [`${label} is done but a slice is not`] : []),
  ];
}

export function problemsOf(root: string, plan: RefactorPlan, analysis: Analysis): string[] {
  const tables = new Set(analysis.tables.map((table) => table.id));
  const capabilities = new Set(analysis.capabilities.map((item) => item.id));
  const owned = plan.modules.flatMap(nodesOf);
  const listed = (key: "tables" | "capabilities") =>
    plan.modules.flatMap((module) => [module, ...module.slices]).flatMap((part) => part[key]);
  const copy = structuredClone(plan);
  const cycles = refresh(copy, analysis);
  const fresh = new Map(copy.modules.map((module) => [module.name, module]));
  const done = new Set(plan.modules.filter((module) => module.status === "done").map((module) => module.name));
  const texts = [...analysis.project.modules.values()].map((module) => module.text);
  const reasons = (label: string, entries: Record<string, string>) =>
    Object.entries(entries)
      .filter(([, reason]) => !reason.trim())
      .map(([name]) => `${label} '${name}' needs a reason`);
  return [
    ...(plan.start ? [] : ["start is empty: the command that starts the API"]),
    ...(tables.size > 0 && !plan.database
      ? ["database is empty, but the project has tables; without it the recorder would use the real database"]
      : []),
    ...(plan.database && !texts.some((text) => text.includes(plan.database!.variable))
      ? [`database.variable: no source file reads ${plan.database.variable}`]
      : []),
    ...(plan.database && !plan.database.migrate
      ? ["database.migrate is empty: the command that creates the tables"]
      : []),
    ...plan.modules
      .filter((module) => !NAME.test(module.name))
      .map((module) => `module '${module.name}': use a kebab-case name`),
    ...plan.modules
      .filter((module, index) => plan.modules.findIndex((item) => item.name === module.name) !== index)
      .map((module) => `module '${module.name}' is declared twice`),
    ...new Set(
      [
        ...listed("tables").map((id) => [id, tables, capabilities, "table", "capabilities"] as const),
        ...listed("capabilities").map((id) => [id, capabilities, tables, "capability", "tables"] as const),
      ]
        .filter(([id, known]) => !known.has(id))
        .map(([id, , other, kind, place]) =>
          other.has(id) ? `'${id}' belongs under ${place}` : `'${id}' is not a ${kind} of this project`,
        ),
    ),
    ...owned.filter((node, index) => owned.indexOf(node) !== index).map((node) => `'${node}' is in two modules`),
    ...[...tables, ...capabilities].filter((node) => !owned.includes(node)).map((node) => `'${node}' is in no module`),
    ...cycles.map(
      (cycle) =>
        `${cycle.join(", ")} depend on each other; merge them, or list one foreign key in ignoredEdges with a reason`,
    ),
    ...plan.modules
      .filter(
        (module) =>
          fresh.get(module.name)!.level !== module.level ||
          fresh.get(module.name)!.dependsOn.join() !== module.dependsOn.join(),
      )
      .map((module) => `module '${module.name}': level or dependsOn is old; run bokman refactor plan`),
    ...plan.modules
      .filter((module) => module.status !== "pending")
      .flatMap((module) =>
        module.dependsOn
          .filter((name) => !done.has(name))
          .map((name) => `module '${module.name}' is ${module.status} but needs '${name}', which is not done`),
      ),
    ...(plan.modules.filter((module) => module.status === "active").length > 1
      ? ["more than one module is active"]
      : []),
    ...[...plan.ignoredEdges, ...plan.extraEdges]
      .filter((edge) => !edge.reason?.trim())
      .map((edge) => `the edge ${edge.from} > ${edge.to} needs a reason`),
    ...plan.modules.flatMap((module) => [
      ...sliceProblems(module),
      ...reasons(`module '${module.name}': ignoredEndpoints`, module.ignoredEndpoints),
      ...reasons(`module '${module.name}': writeExceptions`, module.writeExceptions),
    ]),
    ...(existsSync(path.join(root, "package.json")) ? [] : ["there is no package.json here"]),
  ];
}

export function activeScope(plan: RefactorPlan, name?: string): Scope {
  const module = plan.modules.find((item) => item.status === "active");
  if (!module) throw new UsageError("No module is active; run bokman refactor next");
  if (name && kebab(name) !== module.name) throw new UsageError(`The active module is '${module.name}', not '${name}'`);
  const slice = module.slices.find((item) => item.status === "active");
  return {
    module,
    slice,
    tables: (slice ?? module).tables,
    capabilities: (slice ?? module).capabilities,
    name: slice ? `${module.name}/${slice.name}` : module.name,
  };
}

export const movedNodes = (plan: RefactorPlan) =>
  new Set(
    plan.modules.flatMap((module) =>
      module.status === "done"
        ? nodesOf(module)
        : module.slices.filter((slice) => slice.status === "done").flatMap(nodesOf),
    ),
  );
