import path from "node:path";
import ts from "typescript";
import { type Contents, type Source, walk } from "./env-source";

type Setting = { name: string; type: string; initial: string; rules: string };
type Call = { name: string; args: readonly ts.Expression[] };
type Constants = Map<string, ts.Expression>;

const NAME = /^[A-Z][A-Z0-9_]*$/;
const ENVIRONMENT = /^(process|Bun|import\.meta)\.env$/;
const TESTS = /(^|\/)tests?\/|\.(test|spec)\.[cm]?[jt]sx?$/;
const OPTIONAL = /^(optional|nullish|default|prefault|catch)$/;
const DEPTH = 5;
const COLUMNS = [44, 10, 40];
const TYPES: Record<string, string> = { stringbool: "boolean", int32: "int", nativeEnum: "enum", iso: "date" };

const isEnvironment = (node: ts.Node) =>
  ts.isPropertyAccessExpression(node) && ENVIRONMENT.test(node.getText().replace(/\s/g, ""));

function constantsOf(sources: Source[]): Map<string, Constants> {
  return new Map(
    sources.map(({ file, tree }) => {
      const constants: Constants = new Map();
      walk(tree, (node) => {
        if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer)
          constants.set(node.name.text, node.initializer);
      });
      return [file, constants];
    }),
  );
}

class Reader {
  private readonly own: Constants;
  private readonly all: Map<string, Constants>;

  constructor(all: Map<string, Constants>, file: string) {
    this.all = all;
    this.own = all.get(file)!;
  }

  resolve(node: ts.Expression, depth = 0): ts.Expression {
    if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node))
      return this.resolve(node.expression, depth);
    if (!ts.isIdentifier(node) || depth >= DEPTH) return node;
    const found = this.own.get(node.text) ?? [...this.all.values()].find((item) => item.has(node.text))?.get(node.text);
    return found ? this.resolve(found, depth + 1) : node;
  }

  show(node: ts.Expression | undefined): string {
    if (!node) return "";
    const value = this.resolve(node);
    if (ts.isStringLiteralLike(value) || ts.isNumericLiteral(value)) return value.text;
    if (ts.isArrayLiteralExpression(value)) return value.elements.map((item) => this.show(item)).join(", ");
    return node.getText().replace(/\s+/g, " ");
  }

  chain(node: ts.Expression): Call[] | undefined {
    const value = this.resolve(node);
    if (ts.isIdentifier(value)) return value.text === "z" || value.text === "zod" ? [] : undefined;
    const call = ts.isCallExpression(value) ? value : undefined;
    const access = call ? call.expression : value;
    if (!ts.isPropertyAccessExpression(access)) return undefined;
    return this.chain(access.expression)?.concat({ name: access.name.text, args: call?.arguments ?? [] });
  }

  setting(name: string, calls: Call[]): Setting {
    const [first, second] = calls;
    const kind = (first?.name === "coerce" ? second?.name : first?.name) ?? "";
    const find = (pattern: RegExp) => calls.find((call) => pattern.test(call.name));
    const limit = (pattern: RegExp) => this.show(find(pattern)?.args[0]);
    const number = kind === "number";
    const values = kind === "enum" || kind === "literal" ? this.show(first?.args[0]) : "";
    const low = limit(/^(min|gte)$/);
    const high = limit(/^(max|lte)$/);
    const bounds = [
      low && high ? `${low} to ${high}` : low ? `at least ${low}` : high && `at most ${high}`,
      find(/^positive$/) ? "more than 0" : "",
    ].filter(Boolean);
    const range = bounds.join(", ");
    const pattern = limit(/^regex$/);
    return {
      name,
      type: number && find(/^int$/) ? "int" : (TYPES[kind] ?? kind),
      initial: this.show(find(/^(default|prefault|catch)$/)?.args[0]),
      rules: [
        calls.some((call) => OPTIONAL.test(call.name)) ? "" : "required",
        values && `one of ${values}`,
        range && (number ? range : `length ${range}`),
        pattern && `matches ${pattern}`,
      ]
        .filter(Boolean)
        .join(", "),
    };
  }

  direct(name: string, node: ts.Node, initial?: ts.Expression): Setting {
    let parent = node.parent;
    let value = initial;
    if (ts.isBinaryExpression(parent) && parent.left === node && /^(\?\?|\|\|)$/.test(parent.operatorToken.getText())) {
      value = parent.right;
      parent = parent.parent;
    }
    const converted = ts.isCallExpression(parent) && /^(Number|parseInt|parseFloat)$/.test(parent.expression.getText());
    return { name, type: converted ? "number" : "string", initial: this.show(value), rules: "not validated" };
  }
}

function schemaSettings({ file, tree }: Source, reader: Reader): Setting[] {
  let reads = path.posix.basename(path.posix.dirname(file)) === "configurations";
  const found: Setting[] = [];
  walk(tree, (node) => {
    if (isEnvironment(node)) reads = true;
    if (!ts.isPropertyAssignment(node) || ts.isComputedPropertyName(node.name) || !NAME.test(node.name.text)) return;
    const calls = reader.chain(node.initializer);
    if (calls && calls.length > 0) found.push(reader.setting(node.name.text, calls));
  });
  return reads ? found : [];
}

function directSettings({ tree }: Source, reader: Reader): Setting[] {
  const found: Setting[] = [];
  walk(tree, (node) => {
    if (ts.isVariableDeclaration(node) && node.initializer && isEnvironment(node.initializer)) {
      if (ts.isObjectBindingPattern(node.name))
        for (const item of node.name.elements)
          if (!item.dotDotDotToken)
            found.push(reader.direct((item.propertyName ?? item.name).getText(), item, item.initializer));
      return;
    }
    if (ts.isPropertyAccessExpression(node) && isEnvironment(node.expression))
      found.push(reader.direct(node.name.text, node));
    if (
      ts.isElementAccessExpression(node) &&
      isEnvironment(node.expression) &&
      ts.isStringLiteralLike(node.argumentExpression)
    )
      found.push(reader.direct(node.argumentExpression.text, node));
  });
  return found;
}

export function listEnv({ sources }: Contents): number {
  const own = sources.filter(({ file }) => !TESTS.test(file));
  const constants = constantsOf(own);
  const groups = new Map<string, Setting[]>();
  const known = new Set<string>();
  for (const read of [schemaSettings, directSettings])
    for (const source of own)
      for (const setting of read(source, new Reader(constants, source.file))) {
        if (known.has(setting.name)) continue;
        known.add(setting.name);
        groups.set(source.file, [...(groups.get(source.file) ?? []), setting]);
      }
  const cells = (item: Setting) => [item.name, item.type, item.initial || "-", item.rules];
  const rows = [...groups.values()].flat().map(cells);
  const widths = COLUMNS.map((limit, index) => Math.min(limit, Math.max(7, ...rows.map((row) => row[index]!.length))));
  const print = (row: string[]) =>
    console.log(`  ${row.map((cell, index) => cell.padEnd(widths[index] ?? 0)).join("  ")}`.trimEnd());
  console.log(`ENV LIST: ${known.size} variable(s) read in source; .env is not read`);
  if (known.size > 0) print(["KEY", "TYPE", "DEFAULT", "RULES"]);
  for (const [file, settings] of [...groups].sort(([left], [right]) => left.localeCompare(right))) {
    console.log(`\n${file}`);
    settings.sort((left, right) => left.name.localeCompare(right.name)).forEach((item) => print(cells(item)));
  }
  return 0;
}
