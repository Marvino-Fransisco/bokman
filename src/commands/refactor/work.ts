import { movedNodes, type RefactorPlan, type Scope } from "./plan";
import { type Analysis, type Endpoint, moduleOf, pathTo, type Use } from "./analysis";
import { slugOf } from "./scenarios";
import { toDisk } from "../../linter/layout";

export type Work = {
  tables: string[];
  direct: string[];
  move: string[];
  mixed: Map<string, string[]>;
  reroute: Use[];
  callers: string[];
  readers: string[];
};

const HOME = /^(?:src\/)?(modules|shared-kernel|platform)\//;

export function isLegacy(file: string, plan: RefactorPlan, scope: Scope): boolean {
  const home = moduleOf(file);
  return (
    !plan.modules.some((module) => module.name === home && (module.status === "done" || module === scope.module)) &&
    !/^(?:src\/)?(shared-kernel|platform)\//.test(file)
  );
}

export function workOf(analysis: Analysis, plan: RefactorPlan, scope: Scope): Work {
  const own = new Set(scope.tables);
  const allowed = new Set([...own, ...scope.capabilities, ...movedNodes(plan)]);
  const legacy = [...analysis.project.modules.keys()].filter(
    (file) => isLegacy(file, plan, scope) && !/^tests?\/|\.(test|spec)\.ts$/.test(file),
  );
  const usedBy = (file: string) => analysis.uses.filter((use) => use.file === file);
  const tableFiles = new Map(analysis.tables.map((table) => [table.file, table.id]));
  const endpoints = new Set(analysis.endpoints.map((endpoint) => endpoint.file));
  const imports = (file: string) => analysis.project.modules.get(file)!.references.map((item) => item.target);
  const technologies = (file: string) =>
    analysis.capabilities.filter(
      (item) =>
        item.files.includes(file) ||
        item.users.includes(file) ||
        imports(file).some((target) => target && item.files.includes(target)),
    );
  const adapters = new Set(
    analysis.capabilities.filter((item) => scope.capabilities.includes(item.id)).flatMap((item) => item.files),
  );
  const move: string[] = [];
  const mixed = new Map<string, string[]>();
  const readers: string[] = [];
  const reroute: Use[] = [];
  for (const file of legacy) {
    const uses = usedBy(file);
    const needed = uses.some((use) => own.has(use.table)) || adapters.has(file);
    if (tableFiles.has(file) || file in scope.module.writeExceptions || !needed) continue;
    const outside = technologies(file)
      .map((item) => item.id)
      .filter((id) => !allowed.has(id));
    const foreign = [...new Set(uses.map((use) => use.table).filter((table) => !allowed.has(table)))].sort();
    if (foreign.length === 0 && outside.length === 0) move.push(file);
    else if (foreign.length === 0) mixed.set(file, outside);
    else if (uses.some((use) => own.has(use.table) && use.writes)) {
      mixed.set(file, [...foreign, ...outside]);
      reroute.push(...uses.filter((use) => own.has(use.table) && use.writes));
    } else readers.push(file);
  }
  const moving = new Set([...move, ...mixed.keys()]);
  const callers = legacy.filter(
    (file) =>
      !moving.has(file) &&
      !endpoints.has(file) &&
      analysis.project.modules.get(file)!.references.some((item) => item.target && moving.has(item.target)),
  );
  return {
    tables: analysis.tables.filter((table) => own.has(table.id)).map((table) => `${table.file}: ${table.id}`),
    direct: analysis.capabilities
      .filter((item) => scope.capabilities.includes(item.id))
      .flatMap((item) => item.users.filter((file) => !moving.has(file) && isLegacy(file, plan, scope)))
      .sort(),
    move,
    mixed,
    reroute,
    callers,
    readers,
  };
}

const section = (title: string, lines: string[]) =>
  `## ${title}\n\n${lines.length > 0 ? lines.map((line) => `- ${line}`).join("\n") : "None."}\n`;

export function workText(scope: Scope, work: Work, endpoints: Endpoint[]): string {
  const { module, slice } = scope;
  const first = module.slices.length === 0 || module.slices.every((item) => item.status !== "done");
  return [
    `# ${scope.name}\n\nLevel ${module.level}. Depends on: ${module.dependsOn.join(", ") || "nothing"}.${slice ? ` Slice ${module.slices.indexOf(slice) + 1} of ${module.slices.length}: only its tables move now.` : ""}\n`,
    first
      ? scope.tables.length === 0
        ? `This module only wraps ${scope.capabilities.join(", ")}: an outbound contract in application, the adapter in infrastructure, and a public interface in api/public.\n`
        : `Create the module with \`bokman add module ${module.name} --aggregate <root>\`, and the rest with \`bokman add\` (see the scaffold skill).\n`
      : "",
    section(
      "Tables: move the definition into infrastructure/postgresql of the module; the table itself does not change",
      work.tables.map((item) => `[ ] ${item}`),
    ),
    section(
      "Move into the module: commands and queries to application, database code to infrastructure/postgresql, an adapter to infrastructure/<technology>",
      work.move.map((file) => `[ ] ${file}`),
    ),
    section(
      "Split: this code also uses tables or technologies of other modules, so it calls their public interface or an outbound contract",
      [...work.mixed].map(([file, tables]) => `[ ] ${file} (also uses ${tables.join(", ")})`),
    ),
    section(
      "Writes that must go through the public interface of the module",
      work.reroute.map((use) => `[ ] ${use.file}:${use.line} ${use.table}`),
    ),
    section(
      "Callers of moved code: call the public interface instead",
      work.callers.map((file) => `[ ] ${file}`),
    ),
    section(
      "Uses the technology next to tables: may stay until its own module moves, then it calls the public interface",
      work.direct,
    ),
    section("Readers: may stay until their own module moves", work.readers),
    section(
      "Endpoints with scenarios: the route and the reply stay the same",
      endpoints.map(
        (item) =>
          `[ ] ${item.method} ${item.route} (${item.file}) -> refactor/scenarios/${scope.name}/${slugOf(item)}.json`,
      ),
    ),
  ].join("\n");
}

export function codeProblems(analysis: Analysis, plan: RefactorPlan, scope: Scope, last: boolean): string[] {
  const { module } = scope;
  const home = toDisk(`modules/${module.name}/`, analysis.project.source);
  const files = [...analysis.project.modules.keys()];
  if (!files.some((file) => file.startsWith(home))) return [`${home} does not exist`];
  const own = new Set(scope.tables);
  const legacyImports = files
    .filter((file) => file.startsWith(home))
    .flatMap((file) =>
      analysis.project.modules
        .get(file)!
        .references.flatMap(({ target }) =>
          target && !HOME.test(target) ? [`${file} imports the old code ${target}`] : [],
        ),
    );
  return [
    ...analysis.tables
      .filter((table) => own.has(table.id) && !table.file.startsWith(home) && table.file.endsWith(".ts"))
      .map((table) => `the table ${table.id} is still defined in ${table.file}`),
    ...scope.tables
      .filter((id) => !analysis.tables.some((table) => table.id === id))
      .map((id) => `the table ${id} is gone; keep its name`),
    ...scope.capabilities
      .filter((id) => !analysis.capabilities.some((item) => item.id === id))
      .map((id) => `nothing uses ${id} any more; its adapter belongs in ${home}infrastructure`),
    ...analysis.uses
      .filter(
        (use) =>
          use.writes && own.has(use.table) && !use.file.startsWith(home) && !(use.file in module.writeExceptions),
      )
      .map((use) => `${use.file}:${use.line} still writes ${use.table}`),
    ...legacyImports,
    ...analysis.capabilities
      .filter((item) => scope.capabilities.includes(item.id))
      .flatMap((item) =>
        item.files
          .filter((file) => isLegacy(file, plan, scope) && !(file in module.writeExceptions))
          .map((file) => `${file} still uses ${item.id}`),
      ),
    ...(last ? workOf(analysis, plan, scope).move.map((file) => `${file} still holds code of this module`) : []),
  ];
}

export function reason(analysis: Analysis, file: string, node: string): string[] | undefined {
  const files = new Set(analysis.uses.filter((use) => use.table === node).map((use) => use.file));
  const capability = analysis.capabilities.find((item) => item.id === node);
  for (const item of [...(capability?.files ?? []), ...(capability?.users ?? [])]) files.add(item);
  const owner = analysis.tables.find((item) => item.id === node)?.file;
  if (owner) files.add(owner);
  return pathTo(analysis, file, (item) => files.has(item));
}
