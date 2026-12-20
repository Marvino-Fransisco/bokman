import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { Project } from "../structure/imports";
import { outputOf } from "../shared/output";
import { findAll } from "../add/source";
import { type Capability, capabilitiesOf } from "./capabilities";

export type Table = { id: string; file: string; symbol: string; references: string[] };
export type Endpoint = { method: string; route: string; file: string };
export type Use = { table: string; file: string; line: number; writes: boolean };
export type Analysis = {
  project: Project;
  tables: Table[];
  capabilities: Capability[];
  endpoints: Endpoint[];
  uses: Use[];
};

const VERBS = new Set(["get", "post", "put", "patch", "delete"]);
const WRITES = /^(insert|update|delete|create|createMany|updateMany|deleteMany|upsert|save|remove|softDelete|restore)$/;
const TABLE = /^(pgTable|mysqlTable|sqliteTable|table)$/;
const PRISMA = ["prisma/schema.prisma", "schema.prisma"];

export const isTest = (file: string) => /^tests?\/|\.(test|spec)\.ts$/.test(file);
export const moduleOf = (file: string) => /^(?:src\/)?modules\/([^/]+)\//.exec(file)?.[1];
const camel = (text: string) => text.slice(0, 1).toLowerCase() + text.slice(1);
const textOf = (node: ts.Node | undefined) => (node && ts.isStringLiteralLike(node) ? node.text : undefined);
const calledName = (node: ts.CallExpression) =>
  ts.isPropertyAccessExpression(node.expression)
    ? node.expression.name.text
    : ts.isIdentifier(node.expression)
      ? node.expression.text
      : "";
const decoratorsOf = (node: ts.Node) =>
  (ts.canHaveDecorators(node) ? (ts.getDecorators(node) ?? []) : []).flatMap((item) =>
    ts.isCallExpression(item.expression) ? [item.expression] : [],
  );

export function sourceFiles(root: string): string[] {
  const files = outputOf("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], root) ?? "";
  return files
    .split("\0")
    .filter(
      (file) =>
        /\.ts$/.test(file) &&
        !/\.d\.ts$|(^|\/)(node_modules|dist|migrations)\//.test(file) &&
        existsSync(path.join(root, file)),
    );
}

type Found = { table: Table; names: () => string[] };

function tablesIn(file: string, source: ts.SourceFile): Found[] {
  const drizzle = findAll(source, ts.isVariableDeclaration).flatMap((node): Found[] => {
    const call = node.initializer;
    const id =
      call && ts.isCallExpression(call) && TABLE.test(calledName(call)) ? textOf(call.arguments[0]) : undefined;
    if (!id) return [];
    const symbol = node.name.getText(source);
    return [
      {
        table: { id, file, symbol, references: [] },
        names: () =>
          findAll(call!, ts.isIdentifier)
            .map((item) => item.text)
            .filter((name) => name !== symbol),
      },
    ];
  });
  const entities = findAll(source, ts.isClassDeclaration).flatMap((node): Found[] => {
    const entity = decoratorsOf(node).find((item) => calledName(item) === "Entity");
    if (!entity || !node.name) return [];
    const symbol = node.name.text;
    const names = () =>
      node.members.flatMap((member) => {
        const decorators = decoratorsOf(member);
        const owns =
          decorators.some((item) => calledName(item) === "ManyToOne") ||
          decorators.some((item) => calledName(item) === "JoinColumn");
        const relation = decorators.find((item) => /^(ManyToOne|OneToOne)$/.test(calledName(item)));
        return owns && relation?.arguments[0]
          ? findAll(relation.arguments[0], ts.isIdentifier).map((item) => item.text)
          : [];
      });
    return [{ table: { id: textOf(entity.arguments[0]) ?? symbol, file, symbol, references: [] }, names }];
  });
  return [...drizzle, ...entities];
}

function prismaTables(root: string): Table[] {
  const file = PRISMA.find((item) => existsSync(path.join(root, item)));
  if (!file) return [];
  const models = [...readFileSync(path.join(root, file), "utf8").matchAll(/^model\s+(\w+)\s*\{([\s\S]*?)^\}/gm)];
  const idOf = new Map(models.map(([, name, body]) => [name!, /@@map\("([^"]+)"\)/.exec(body!)?.[1] ?? name!]));
  return models.map(([, name, body]) => ({
    id: idOf.get(name!)!,
    file,
    symbol: name!,
    references: [...body!.matchAll(/^\s*\w+\s+(\w+)\??\s+@relation\([^)]*fields:/gm)].flatMap(
      (match) => idOf.get(match[1]!) ?? [],
    ),
  }));
}

function prefixOf(source: ts.SourceFile): string {
  for (const node of findAll(source, ts.isNewExpression)) {
    const options = node.arguments?.[0];
    if (node.expression.getText(source) !== "Elysia" || !options || !ts.isObjectLiteralExpression(options)) continue;
    const prefix = options.properties.find(
      (item): item is ts.PropertyAssignment => ts.isPropertyAssignment(item) && item.name.getText(source) === "prefix",
    );
    return textOf(prefix?.initializer) ?? "";
  }
  return "";
}

const join = (...parts: string[]) =>
  `/${parts
    .flatMap((part) => part.split("/"))
    .filter(Boolean)
    .join("/")}`;

function endpointsIn(file: string, source: ts.SourceFile): Endpoint[] {
  const prefix = prefixOf(source);
  const calls = findAll(source, ts.isCallExpression).flatMap((node): Endpoint[] => {
    const method = calledName(node);
    const route = textOf(node.arguments[0]);
    if (!VERBS.has(method) || !ts.isPropertyAccessExpression(node.expression) || node.arguments.length < 2) return [];
    return route === undefined || (route !== "" && !route.startsWith("/"))
      ? []
      : [{ method: method.toUpperCase(), route: join(prefix, route), file }];
  });
  const nest = findAll(source, ts.isClassDeclaration).flatMap((node) => {
    const controller = decoratorsOf(node).find((item) => calledName(item) === "Controller");
    if (!controller) return [];
    return node.members.flatMap((member) =>
      decoratorsOf(member)
        .filter((item) => VERBS.has(calledName(item).toLowerCase()))
        .map((item) => ({
          method: calledName(item).toUpperCase(),
          route: join(textOf(controller.arguments[0]) ?? "", textOf(item.arguments[0]) ?? ""),
          file,
        })),
    );
  });
  return [...calls, ...nest];
}

function importedFrom(project: Project, file: string): Map<string, { file: string; name: string }> {
  const found = new Map<string, { file: string; name: string }>();
  for (const { target, statement } of project.modules.get(file)!.references) {
    const bindings = statement && ts.isImportDeclaration(statement) ? statement.importClause?.namedBindings : undefined;
    if (!target || !bindings) continue;
    if (ts.isNamespaceImport(bindings)) {
      project
        .exportsOf(target)
        .forEach((origin, name) => found.set(`${bindings.name.text}.${name}`, { file: origin, name }));
      continue;
    }
    const origins = project.exportsOf(target);
    for (const item of bindings.elements) {
      const name = (item.propertyName ?? item.name).text;
      found.set(item.name.text, { file: origins.get(name) ?? target, name });
    }
  }
  return found;
}

function usesIn(file: string, source: ts.SourceFile, visible: Map<string, Table>, prisma: Map<string, Table>): Use[] {
  const uses: Use[] = [];
  const add = (table: Table, node: ts.Node, writes: boolean) =>
    uses.push({
      table: table.id,
      file,
      writes,
      line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
    });
  const entities = findAll(source, ts.isCallExpression).some(
    (node) =>
      ts.isPropertyAccessExpression(node.expression) && /^(save|remove|softDelete)$/.test(node.expression.name.text),
  );
  for (const node of findAll(
    source,
    (item): item is ts.Identifier | ts.PropertyAccessExpression =>
      ts.isIdentifier(item) || ts.isPropertyAccessExpression(item),
  )) {
    if (ts.isPropertyAccessExpression(node) && /(^|\.)(prisma|tx|db|client)$/i.test(node.expression.getText(source))) {
      const table = prisma.get(node.name.text);
      const method = ts.isPropertyAccessExpression(node.parent) ? node.parent.name.text : "";
      if (table) add(table, node, WRITES.test(method));
      continue;
    }
    const table = visible.get(node.getText(source));
    if (!table || findAncestor(node, ts.isImportDeclaration)) continue;
    const call = ts.isCallExpression(node.parent) && node.parent.arguments[0] === node ? calledName(node.parent) : "";
    add(table, node, WRITES.test(call) || (/Repository$/.test(call) && entities));
  }
  return uses;
}

function findAncestor<T extends ts.Node>(node: ts.Node, test: (node: ts.Node) => node is T): T | undefined {
  for (let current = node.parent; current; current = current.parent) if (test(current)) return current;
  return undefined;
}

export function analyze(root: string): Analysis {
  const project = new Project(root, sourceFiles(root));
  const files = [...project.modules.values()].filter((item) => !isTest(item.file));
  const found = files.flatMap((item) => tablesIn(item.file, item.source));
  const prismaModels = prismaTables(root);
  const prisma = new Map(prismaModels.map((table) => [camel(table.symbol), table]));
  const declared = new Map(found.map(({ table }) => [`${table.file}#${table.symbol}`, table]));
  const visibleIn = (file: string) => {
    const visible = new Map<string, Table>();
    for (const { table } of found) if (table.file === file) visible.set(table.symbol, table);
    importedFrom(project, file).forEach((origin, name) => {
      const table = declared.get(`${origin.file}#${origin.name}`);
      if (table) visible.set(name, table);
    });
    return visible;
  };
  for (const { table, names } of found) {
    const visible = visibleIn(table.file);
    table.references = [...new Set(names().flatMap((name) => visible.get(name)?.id ?? []))]
      .filter((id) => id !== table.id)
      .sort();
  }
  const tables = [...found.map((item) => item.table), ...prismaModels].sort((a, b) => a.id.localeCompare(b.id));
  const uses = files.flatMap((item) => usesIn(item.file, item.source, visibleIn(item.file), prisma));
  const owners = new Set(tables.map((table) => table.file));
  return {
    project,
    tables,
    capabilities: capabilitiesOf(
      files,
      new Set(tables.map((table) => table.id)),
      new Set([...uses.map((use) => use.file), ...owners]),
    ),
    endpoints: files
      .flatMap((item) => endpointsIn(item.file, item.source))
      .sort((a, b) => `${a.route} ${a.method}`.localeCompare(`${b.route} ${b.method}`)),
    uses: uses.filter((use) => !owners.has(use.file) || use.writes),
  };
}

export function pathTo(analysis: Analysis, from: string, reached: (file: string) => boolean): string[] | undefined {
  const queue = [[from]];
  const seen = new Set([from]);
  while (queue.length > 0) {
    const route = queue.shift()!;
    const file = route.at(-1)!;
    if (reached(file)) return route;
    for (const { target } of analysis.project.modules.get(file)?.references ?? []) {
      if (!target || seen.has(target)) continue;
      seen.add(target);
      queue.push([...route, target]);
    }
  }
  return undefined;
}

export function components(nodes: string[], edges: (node: string) => string[]): string[][] {
  const index = new Map<string, number>();
  const low = new Map<string, number>();
  const stack: string[] = [];
  const result: string[][] = [];
  const visit = (node: string): void => {
    index.set(node, index.size);
    low.set(node, index.get(node)!);
    stack.push(node);
    for (const next of edges(node)) {
      if (!index.has(next)) visit(next);
      if (stack.includes(next)) low.set(node, Math.min(low.get(node)!, low.get(next)!));
    }
    if (low.get(node) !== index.get(node)) return;
    result.push(stack.splice(stack.indexOf(node)).sort());
  };
  nodes.forEach((node) => index.has(node) || visit(node));
  return result;
}
