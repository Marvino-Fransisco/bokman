import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { sourceOf, toLogical } from "../../linter/layout";
import { UsageError } from "../shared/context";

export type Reference = {
  start: number;
  end: number;
  specifier: string;
  literal: [number, number];
  target: string | undefined;
  statement: ts.ImportDeclaration | ts.ExportDeclaration | undefined;
};
export type Module = { file: string; text: string; source: ts.SourceFile; references: Reference[]; barrel: boolean };

export function aliasesOf(root: string): Record<string, string> {
  const file = path.join(root, "tsconfig.json");
  if (!existsSync(file)) return { "@/": "" };
  const paths = ts.readConfigFile(file, (name) => readFileSync(name, "utf8")).config?.compilerOptions?.paths as
    Record<string, string[]> | undefined;
  if (!paths) return { "@/": "" };
  return Object.fromEntries(
    Object.entries(paths)
      .filter(([key, value]) => key.endsWith("*") && value[0]?.endsWith("*"))
      .map(([key, value]) => [key.slice(0, -1), path.posix.normalize(value[0]!.slice(0, -1)).replace(/^\.\/?/, "")]),
  );
}

export class Project {
  readonly root: string;
  readonly source: string;
  readonly aliases: Record<string, string>;
  readonly modules = new Map<string, Module>();

  constructor(root: string, files: string[]) {
    this.root = root;
    this.source = sourceOf(root);
    this.aliases = aliasesOf(root);
    const known = new Set(files);
    for (const file of files) {
      const text = readFileSync(path.join(root, file), "utf8");
      const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
      const references: Reference[] = [];
      const add = (literal: ts.Node, statement?: ts.ImportDeclaration | ts.ExportDeclaration) => {
        if (!ts.isStringLiteralLike(literal)) return;
        const node = statement ?? literal;
        references.push({
          start: node.getStart(source),
          end: node.getEnd(),
          specifier: literal.text,
          literal: [literal.getStart(source), literal.getEnd()],
          target: this.resolve(literal.text, file, known),
          statement,
        });
      };
      const visit = (node: ts.Node): void => {
        if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier)
          add(node.moduleSpecifier, node);
        else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) add(node.argument.literal);
        else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0])
          add(node.arguments[0]);
        ts.forEachChild(node, visit);
      };
      visit(source);
      const barrel =
        source.statements.length > 0 &&
        source.statements.every((item) => ts.isExportDeclaration(item) && item.moduleSpecifier);
      this.modules.set(file, { file, text, source, references, barrel });
    }
  }

  private resolve(specifier: string, from: string, known: Set<string>): string | undefined {
    const alias = Object.keys(this.aliases).find((prefix) => specifier.startsWith(prefix));
    const base = specifier.startsWith(".")
      ? path.posix.join(path.posix.dirname(from), specifier)
      : alias === undefined
        ? undefined
        : path.posix.join(this.aliases[alias]!, specifier.slice(alias.length));
    if (base === undefined) return undefined;
    return [base, `${base}.ts`, `${base}/index.ts`, base.replace(/\.js$/, ".ts")].find((candidate) =>
      known.has(candidate),
    );
  }

  exportsOf(file: string, seen = new Set<string>()): Map<string, string> {
    const found = new Map<string, string>();
    const module = this.modules.get(file);
    if (!module || seen.has(file)) return found;
    seen.add(file);
    for (const statement of module.source.statements) {
      if (ts.isExportDeclaration(statement)) {
        const target = module.references.find((item) => item.statement === statement)?.target;
        const below = target ? this.exportsOf(target, new Set(seen)) : new Map<string, string>();
        if (!statement.exportClause) below.forEach((origin, name) => found.set(name, origin));
        else if (ts.isNamedExports(statement.exportClause))
          for (const item of statement.exportClause.elements)
            found.set(item.name.text, item.propertyName ? file : (below.get(item.name.text) ?? file));
        continue;
      }
      const exported =
        ts.canHaveModifiers(statement) &&
        ts.getModifiers(statement)?.some((item) => item.kind === ts.SyntaxKind.ExportKeyword);
      if (!exported) continue;
      if (ts.isVariableStatement(statement))
        for (const item of statement.declarationList.declarations) found.set(item.name.getText(module.source), file);
      else {
        const name = (statement as ts.DeclarationStatement).name;
        if (name) found.set(name.getText(module.source), file);
      }
    }
    return found;
  }

  specifier(from: string, to: string): string {
    const bare = to.replace(/\.ts$/, "");
    const owner = (file: string) => {
      const local = toLogical(file, this.source);
      return local
        .split("/")
        .slice(0, local.startsWith("modules/") ? 2 : 1)
        .join("/");
    };
    const alias = Object.entries(this.aliases).find(([, base]) => bare.startsWith(base));
    if (alias && owner(from) !== owner(to)) return alias[0] + bare.slice(alias[1].length);
    const relative = path.posix.relative(path.posix.dirname(from), bare);
    return relative.startsWith(".") ? relative : `./${relative}`;
  }

  rewrite(file: string, moves: Map<string, string>, removed: Set<string>): string {
    const module = this.modules.get(file)!;
    const from = moves.get(file) ?? file;
    const at = (target: string) => moves.get(target) ?? target;
    let text = module.text;
    for (const item of [...module.references].sort((a, b) => b.start - a.start)) {
      if (!item.target) continue;
      if (removed.has(item.target)) {
        text = text.slice(0, item.start) + this.expand(module, item, from, at) + text.slice(item.end);
      } else if (from !== file || at(item.target) !== item.target) {
        const quote = module.text[item.literal[0]]!;
        text =
          text.slice(0, item.literal[0]) +
          quote +
          this.specifier(from, at(item.target)) +
          quote +
          text.slice(item.literal[1]);
      }
    }
    return text;
  }

  private expand(module: Module, item: Reference, from: string, at: (target: string) => string): string {
    const line = module.source.getLineAndCharacterOfPosition(item.start).line + 1;
    const fail = (reason: string): never => {
      throw new UsageError(`${module.file}:${line} ${reason}; nothing was changed`);
    };
    const statement = item.statement;
    const clause = statement && ts.isImportDeclaration(statement) ? statement.importClause : undefined;
    if (!clause?.namedBindings || !ts.isNamedImports(clause.namedBindings) || clause.name)
      return fail(`uses the barrel ${item.target} without named imports`);
    const origins = this.exportsOf(item.target!);
    const groups = new Map<string, string[]>();
    for (const element of clause.namedBindings.elements) {
      const name = (element.propertyName ?? element.name).getText(module.source);
      const origin = origins.get(name) ?? fail(`imports '${name}', which ${item.target} does not export`);
      groups.set(origin, [...(groups.get(origin) ?? []), element.getText(module.source)]);
    }
    const prefix = clause.phaseModifier === ts.SyntaxKind.TypeKeyword ? "import type" : "import";
    return [...groups]
      .map(([origin, names]) => `${prefix} { ${names.join(", ")} } from "${this.specifier(from, at(origin))}";`)
      .join("\n");
  }
}
