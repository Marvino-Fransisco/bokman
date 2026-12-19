import ts from "typescript";

export type Style = "object" | "positional";
type List = { readonly list: ts.NodeArray<ts.Node>; readonly separator: string; readonly before?: ts.Node | undefined };

export const parse = (text: string): ts.SourceFile =>
  ts.createSourceFile("source.ts", text, ts.ScriptTarget.Latest, true);

export function find<T extends ts.Node>(root: ts.Node, test: (node: ts.Node) => node is T): T | undefined {
  if (test(root)) return root;
  return ts.forEachChild(root, (child) => find(child, test));
}

export function findAll<T extends ts.Node>(root: ts.Node, test: (node: ts.Node) => node is T): T[] {
  const found: T[] = [];
  const visit = (node: ts.Node): void => {
    if (test(node)) found.push(node);
    ts.forEachChild(node, visit);
  };
  visit(root);
  return found;
}

const splice = (text: string, at: number, inserted: string) => text.slice(0, at) + inserted + text.slice(at);

function insert(text: string, { list, separator, before }: List, item: string): string {
  if (before) return splice(text, before.getStart(), `${item}${separator}`);
  const last = list.at(-1);
  return last ? splice(text, last.getEnd(), `${separator}${item}`) : splice(text, list.pos, item);
}

const isFunction = (node: ts.Node): node is ts.FunctionLikeDeclaration =>
  ts.isFunctionDeclaration(node) ||
  ts.isArrowFunction(node) ||
  ts.isFunctionExpression(node) ||
  ts.isMethodDeclaration(node);
export const isCallTo =
  (name: string) =>
  (node: ts.Node): node is ts.CallExpression =>
    ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === name;

export function functionNamed(source: ts.SourceFile, name: string): ts.FunctionLikeDeclaration | undefined {
  const declared = find(
    source,
    (node): node is ts.FunctionDeclaration => ts.isFunctionDeclaration(node) && node.name?.text === name,
  );
  if (declared) return declared;
  const variable = find(
    source,
    (node): node is ts.VariableDeclaration =>
      ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === name,
  );
  return variable?.initializer && isFunction(variable.initializer) ? variable.initializer : undefined;
}

export function enclosing(node: ts.Node): { name: string; node: ts.FunctionLikeDeclaration } | undefined {
  for (let current = node.parent; current; current = current.parent) {
    if (ts.isFunctionDeclaration(current) && current.name) return { name: current.name.text, node: current };
    if (isFunction(current) && ts.isVariableDeclaration(current.parent) && ts.isIdentifier(current.parent.name))
      return { name: current.parent.name.text, node: current };
  }
  return undefined;
}

export function returned(fn: ts.FunctionLikeDeclaration): ts.Expression | undefined {
  if (!fn.body) return undefined;
  let result: ts.Expression | undefined = ts.isBlock(fn.body) ? undefined : fn.body;
  const visit = (node: ts.Node): void => {
    if (isFunction(node)) return;
    if (ts.isReturnStatement(node)) result = node.expression;
    ts.forEachChild(node, visit);
  };
  if (ts.isBlock(fn.body)) visit(fn.body);
  while (result && ts.isParenthesizedExpression(result)) result = result.expression;
  return result;
}

export function relativeImport(from: string, to: string): string {
  const source = from.split("/").slice(0, -1);
  const target = to.replace(/\.ts$/, "").split("/");
  while (source.length > 0 && source[0] === target[0]) {
    source.shift();
    target.shift();
  }
  return `${source.length > 0 ? "../".repeat(source.length) : "./"}${target.join("/")}`;
}

export function addImport(text: string, name: string, from: string, typeOnly: boolean): string {
  const source = parse(text);
  const imports = source.statements.filter(ts.isImportDeclaration);
  const named = (item: ts.ImportDeclaration) => {
    const bindings = item.importClause?.namedBindings;
    return bindings && ts.isNamedImports(bindings) ? bindings.elements : undefined;
  };
  const matching = imports.filter((item) => (item.moduleSpecifier as ts.StringLiteral).text === from && named(item));
  const same =
    matching.find((item) => named(item)!.some((element) => element.name.text === name)) ??
    matching.find((item) => !item.importClause!.isTypeOnly) ??
    matching[0];
  const line = `import ${typeOnly ? "type " : ""}{ ${name} } from "${from}";`;
  if (same) {
    const elements = named(same)!;
    const known = elements.find((item) => item.name.text === name);
    const types = same.importClause!.isTypeOnly;
    if (known && (typeOnly || (!types && !known.isTypeOnly))) return text;
    if (known)
      return addImport(text.slice(0, known.getStart()) + name + text.slice(known.getEnd()), name, from, false).replace(
        "import type {",
        types ? "import {" : "import type {",
      );
    if (!types || typeOnly)
      return insert(text, { list: elements, separator: ", " }, typeOnly && !types ? `type ${name}` : name);
  }
  const last = imports.at(-1);
  return last ? splice(text, last.getEnd(), `\n${line}`) : `${line}\n\n${text}`;
}

export function hasMember(text: string, name: string): boolean {
  return (
    find(
      parse(text),
      (node): node is ts.Node =>
        (ts.isMethodSignature(node) || ts.isPropertySignature(node) || ts.isPropertyAssignment(node)) &&
        node.name.getText() === name,
    ) !== undefined
  );
}

export function addInterfaceMember(text: string, name: string, member: string): string | undefined {
  const node = find(
    parse(text),
    (item): item is ts.InterfaceDeclaration => ts.isInterfaceDeclaration(item) && item.name.text === name,
  );
  return node && insert(text, { list: node.members, separator: "\n  " }, member);
}

function literalOf(
  node: ts.Node | undefined,
  source: ts.SourceFile,
): ts.TypeLiteralNode | ts.InterfaceDeclaration | undefined {
  if (!node) return undefined;
  if (ts.isTypeLiteralNode(node)) return node;
  if (ts.isIntersectionTypeNode(node)) return node.types.map((item) => literalOf(item, source)).find(Boolean);
  if (!ts.isTypeReferenceNode(node)) return undefined;
  const name = node.typeName.getText();
  const declared = source.statements.find(
    (item): item is ts.InterfaceDeclaration | ts.TypeAliasDeclaration =>
      (ts.isInterfaceDeclaration(item) || ts.isTypeAliasDeclaration(item)) && item.name.text === name,
  );
  return declared && (ts.isInterfaceDeclaration(declared) ? declared : literalOf(declared.type, source));
}

export function addTypeMember(text: string, name: string, member: string): string | undefined {
  const source = parse(text);
  const node = source.statements.find(
    (item): item is ts.TypeAliasDeclaration => ts.isTypeAliasDeclaration(item) && item.name.text === name,
  );
  const literal = literalOf(node?.type, source);
  return literal && insert(text, { list: literal.members, separator: "\n  " }, member);
}

export function addObjectProperty(
  text: string,
  object: ts.ObjectLiteralExpression,
  property: string,
  before?: string,
): string {
  return insert(
    text,
    {
      list: object.properties,
      separator: ", ",
      before: before ? object.properties.find((item) => item.name?.getText() === before) : undefined,
    },
    property,
  );
}

export function addReturnedProperty(text: string, fn: string, property: string): string | undefined {
  const declared = functionNamed(parse(text), fn);
  const result = declared && returned(declared);
  return result && ts.isObjectLiteralExpression(result) ? addObjectProperty(text, result, property) : undefined;
}

export function parameters(text: string, fn: string): { name: string; type: string }[] {
  const source = parse(text);
  return (functionNamed(source, fn)?.parameters ?? []).flatMap((item) => {
    if (ts.isIdentifier(item.name)) return [{ name: item.name.text, type: item.type?.getText() ?? "" }];
    const members: ts.TypeElement[] = [...(literalOf(item.type, source)?.members ?? [])];
    return members
      .filter(ts.isPropertySignature)
      .map((member) => ({ name: member.name.getText(), type: member.type?.getText() ?? "" }));
  });
}

export function addParameter(text: string, fn: string, parameter: string, before?: string): string | undefined {
  const declared = functionNamed(parse(text), fn);
  return (
    declared &&
    insert(
      text,
      {
        list: declared.parameters,
        separator: ", ",
        before: before ? declared.parameters.find((item) => item.name.getText() === before) : undefined,
      },
      parameter,
    )
  );
}

export function addDependency(
  text: string,
  fn: string,
  name: string,
  type: string,
): { text: string; access: string; style: Style } | undefined {
  const source = parse(text);
  const declared = functionNamed(source, fn);
  if (!declared) return undefined;
  const [first, ...others] = declared.parameters;
  const literal = first && others.length === 0 ? literalOf(first.type, source) : undefined;
  if (!first || !literal)
    return {
      text: insert(text, { list: declared.parameters, separator: ", " }, `${name}: ${type}`),
      access: name,
      style: "positional",
    };
  const member = `readonly ${name}: ${type};`;
  if (ts.isIdentifier(first.name))
    return {
      text: insert(text, { list: literal.members, separator: "\n  " }, member),
      access: `${first.name.text}.${name}`,
      style: "object",
    };
  if (!ts.isObjectBindingPattern(first.name)) return undefined;
  const edits = [
    { list: literal.members, separator: "\n  ", item: member },
    { list: first.name.elements, separator: ", ", item: name },
  ].sort((a, b) => b.list.pos - a.list.pos);
  return { text: edits.reduce((result, edit) => insert(result, edit, edit.item), text), access: name, style: "object" };
}

export function addArgument(
  text: string,
  callee: string,
  value: string,
  options: { style?: Style; name?: string; beforeLast?: boolean } = {},
): string {
  const calls = findAll(parse(text), isCallTo(callee)).sort((a, b) => b.getStart() - a.getStart());
  return calls.reduce((result, call) => {
    const object = call.arguments[0];
    if (options.style === "object")
      return object && ts.isObjectLiteralExpression(object)
        ? addObjectProperty(result, object, options.name === value ? value : `${options.name}: ${value}`)
        : result;
    return insert(
      result,
      { list: call.arguments, separator: ", ", before: options.beforeLast ? call.arguments.at(-1) : undefined },
      value,
    );
  }, text);
}

export function initializedBy(scope: ts.Node, callee: (name: string) => boolean): string | undefined {
  const variable = find(scope, (node): node is ts.VariableDeclaration => {
    if (!ts.isVariableDeclaration(node) || !node.initializer) return false;
    const value = ts.isAwaitExpression(node.initializer) ? node.initializer.expression : node.initializer;
    return ts.isCallExpression(value) && ts.isIdentifier(value.expression) && callee(value.expression.text);
  });
  return variable?.name.getText();
}

export function insertBeforeStatement(text: string, node: ts.Node, statement: string): string {
  let current = node;
  while (current.parent && !ts.isSourceFile(current.parent) && !ts.isBlock(current.parent)) current = current.parent;
  return splice(text, current.getStart(), `${statement}\n`);
}

export function appendToReturned(text: string, fn: string, call: string): string | undefined {
  const declared = functionNamed(parse(text), fn);
  const result = declared && returned(declared);
  return result && splice(text, result.getEnd(), call);
}
