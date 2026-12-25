import ts from "typescript";
import { toDisk, toLogical } from "../../linter/layout";
import { kebab } from "../../linter/place";
import type { Module, Project } from "./imports";
import type { StructurePlan } from "./structure";

type Pluralize = (word: string) => string;

const stem = (file: string) =>
  file
    .split("/")
    .at(-1)!
    .replace(/\.ts$/, "")
    .replace(
      /\.(entity|vo|error|const|port|request|response|criteria|model|schema|enum|use-case|worker|controller|drizzle|repository|provider)$/,
      "",
    )
    .replace(/\.test$/, "");
const moduleOf = (file: string) => /^(?:src\/)?modules\/([^/]+)\//.exec(file)?.[1];

function ownership(project: Project): Map<string, Set<string>> {
  const owners = new Map<string, Set<string>>();
  for (const entity of [...project.modules.keys()].filter((file) =>
    /^(?:src\/)?modules\/[^/]+\/domain\/entities\/.+\.ts$/.test(file),
  )) {
    const queue = [entity];
    const seen = new Set(queue);
    while (queue.length > 0) {
      for (const { target } of project.modules.get(queue.pop()!)!.references) {
        if (!target || seen.has(target) || moduleOf(target) !== moduleOf(entity) || /\/entities\//.test(target))
          continue;
        seen.add(target);
        queue.push(target);
        owners.set(target, (owners.get(target) ?? new Set()).add(stem(entity)));
      }
    }
  }
  return owners;
}

function namesOf(statement: ts.ImportDeclaration | ts.ExportDeclaration | undefined): string[] {
  const bindings = statement && ts.isImportDeclaration(statement) ? statement.importClause?.namedBindings : undefined;
  return bindings && ts.isNamedImports(bindings)
    ? bindings.elements.map((item) => (item.propertyName ?? item.name).text)
    : [];
}

function writes(module: Module): boolean {
  let found = false;
  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      /^(save|create|add|insert|update|delete|remove|complete|fail|start|claim|run)/.test(node.expression.name.text)
    )
      found = true;
    ts.forEachChild(node, visit);
  };
  visit(module.source);
  return found;
}

export function propose(project: Project, pluralize: Pluralize): StructurePlan {
  const plan: StructurePlan = { moves: {}, remove: [], review: {} };
  const owners = ownership(project);
  const files = [...project.modules.keys()];
  const roots = new Map(
    files
      .filter((file) => /^(?:src\/)?modules\/(?!shared\/)[^/]+\/domain\/entities\/[^/]+\.entity\.ts$/.test(file))
      .map((file) => [stem(file), moduleOf(file)!]),
  );
  const users = (file: string) =>
    files.filter((other) =>
      project.modules
        .get(other)!
        .references.some(
          (item) =>
            item.target === file ||
            (item.target &&
              project.modules.get(item.target)?.barrel &&
              namesOf(item.statement).some((name) => project.exportsOf(item.target!).get(name) === file)),
        ),
    );
  const businessModule = (file: string) => {
    const names = new Set(
      project.modules.get(file)!.references.flatMap(({ target }) => {
        if (!target) return [];
        const root = /\/schemas\//.test(target) ? roots.get(stem(target)) : moduleOf(target);
        return root && root !== "shared" ? [root] : [];
      }),
    );
    return names.size === 1 ? [...names][0] : undefined;
  };
  const aggregate = (file: string) => {
    const set = owners.get(file);
    return set?.size === 1 ? pluralize([...set][0]!) : "shared";
  };
  for (const file of files) {
    const module = project.modules.get(file)!;
    const name = stem(file);
    const local = toLogical(file, project.source);
    const to = (place: string, review?: string) => {
      const target = toDisk(place, project.source);
      if (target !== file) plan.moves[file] = target;
      if (review) plan.review[file] = review;
    };
    const owner = moduleOf(file);
    if (module.barrel && owner && /^modules\/[^/]+\/index\.ts$/.test(local)) {
      plan.remove.push(file);
      continue;
    }
    if (/\.test\.ts$/.test(file) && !file.startsWith("tests/")) {
      const layer = owner
        ? (/^modules\/[^/]+\/(domain|application|infrastructure)\//.exec(local)?.[1] ?? "integration")
        : undefined;
      if (owner && layer) to(`tests/${owner === "shared" ? "shared-kernel" : owner}/${layer}/${name}.test.ts`);
      else plan.review[file] = "choose tests/<module>/<layer>";
      continue;
    }
    const rest = owner ? local.slice(`modules/${owner}/`.length) : local;
    const base = owner === "shared" ? "shared-kernel" : `modules/${owner}`;
    const area = owner === "shared" ? `${base}/domain` : `${base}/domain/${aggregate(file)}`;
    if (owner) {
      const entity = /^domain\/entities\/([^/]+)\.entity\.ts$/.exec(rest);
      const folder = /^domain\/(value-objects|errors|enumerations)\/([^/]+)$/.exec(rest);
      const dto = /^ports\/dtos\/(requests|responses|criteria|models)\/([^/]+)$/.exec(rest);
      const port = /^ports\/([^/]+)\.port\.ts$/.exec(rest);
      if (entity && owner !== "shared")
        to(
          `${base}/domain/${pluralize(entity[1]!)}/${entity[1]}.entity.ts`,
          "a root of its own aggregate? a child goes in entities of its root",
        );
      else if (/^domain\/entities\/entity\.ts$/.test(rest) && owner === "shared")
        to("shared-kernel/domain/entities/base-entity.ts");
      else if (folder) to(`${area}/${folder[1]}/${folder[2]!.replace(/\.vo\.ts$/, ".ts")}`);
      else if (/^constants\//.test(rest)) to(`${area}/constants/${name}.ts`);
      else if (dto) {
        const kind = { requests: "request", responses: "response", criteria: "query", models: "result" }[dto[1]!]!;
        to(
          `${base}/application/common/dtos/${kind}/${dto[2]}`,
          dto[1] === "criteria" ? "params instead of query when it goes to a repository or adapter" : undefined,
        );
      } else if (port) {
        const root = port[1]!.replace(/-repository$/, "");
        const outbound = owner === "shared" || users(file).some((user) => /(^|\/)infrastructure\//.test(user));
        if (port[1]!.endsWith("-repository") && roots.get(root) === owner)
          to(`${base}/domain/${pluralize(root)}/${root}-repository.ts`);
        else
          to(
            `${base}/application/${owner === "shared" ? "" : "common/"}contracts/${outbound ? "outbound" : "inbound"}/${port[1]}.ts`,
            port[1]!.endsWith("-repository") ? "no root has this name; split it per aggregate" : undefined,
          );
      } else if (/^application\/use-cases\//.test(rest))
        to(`${base}/application/common/${writes(module) ? "commands" : "queries"}/${name}.handler.ts`);
      else
        plan.review[file] = "no standard folder; a pure rule or computation belongs in value-objects of its aggregate";
      continue;
    }
    if (/\/schemas\/[^/]+\.schema\.ts$/.test(file)) {
      const home = roots.get(name) ?? businessModule(file);
      if (roots.has(name))
        to(`modules/${home}/infrastructure/postgresql/${pluralize(name)}/configurations/${name}.schema.ts`);
      else if (home) to(`modules/${home}/infrastructure/postgresql/configurations/${name}.schema.ts`);
      else
        to(
          `modules/persistence/infrastructure/postgresql/configurations/${name}.schema.ts`,
          "shared columns, or a table without an entity?",
        );
    } else if (/\.controller\.ts$/.test(file) && businessModule(file))
      to(`modules/${businessModule(file)}/api/http/controllers/${name}.controller.ts`);
    else if (/(^|\/)workers\/[^/]+\.worker\.ts$/.test(file) && businessModule(file))
      to(`modules/${businessModule(file)}/api/workers/${name}.worker.ts`);
    else if (/^bootstrap\//.test(local)) to(`hosts/${kebab(name)}/main.ts`);
    else if (!/^(hosts|shared-kernel|tests|scripts|types)\//.test(local) && file.includes("/"))
      plan.review[file] = businessModule(file)
        ? `infrastructure/<technology> of the module ${businessModule(file)}`
        : "a technical module, a host, or a module";
  }
  return plan;
}
