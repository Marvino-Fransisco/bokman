export type Node = any;

export type Declaration = {
  name: string;
  kind: "type" | "interface" | "class" | "function" | "const" | "enum";
  exported: boolean;
  node: Node;
  value: Node;
};

export function unwrap(node: Node): Node {
  let current = node;
  while (
    current &&
    /^(TSAsExpression|TSSatisfiesExpression|TSNonNullExpression|AwaitExpression|ChainExpression)$/.test(current.type)
  ) {
    current = current.expression ?? current.argument;
  }
  return current;
}

export const isFunction = (node: Node): boolean =>
  /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression|TSEmptyBodyFunctionExpression|TSDeclareFunction)$/.test(
    node?.type ?? "",
  );

export function declarations(program: Node): Declaration[] {
  return program.body.flatMap((statement: Node): Declaration[] => {
    const exported = /^Export(Named|Default)Declaration$/.test(statement.type);
    const node = exported ? statement.declaration : statement;
    const entry = (kind: Declaration["kind"], name: string, value: Node = node): Declaration => ({
      name,
      kind,
      exported,
      node: node,
      value,
    });
    switch (node?.type) {
      case "TSTypeAliasDeclaration":
        return [entry("type", node.id.name, node.typeAnnotation)];
      case "TSInterfaceDeclaration":
        return [entry("interface", node.id.name)];
      case "ClassDeclaration":
        return [entry("class", node.id?.name ?? "default")];
      case "TSEnumDeclaration":
        return [entry("enum", node.id.name)];
      case "TSDeclareFunction":
      case "FunctionDeclaration":
        return [entry("function", node.id?.name ?? "default")];
      case "VariableDeclaration":
        return node.declarations
          .filter((item: Node) => item.id.type === "Identifier")
          .map((item: Node) => {
            const value = unwrap(item.init);
            return { name: item.id.name, kind: isFunction(value) ? "function" : "const", exported, node: item, value };
          });
      default:
        return [];
    }
  });
}

export function walk(root: Node, visit: (node: Node) => boolean | void): void {
  if (!root || typeof root.type !== "string") return;
  if (visit(root) === false) return;
  for (const [key, value] of Object.entries(root)) {
    if (key === "parent" || key === "loc" || key === "range" || key === "tokens" || key === "comments") continue;
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child && typeof (child as Node).type === "string") walk(child, visit);
    }
  }
}

export function some(root: Node, test: (node: Node) => boolean): boolean {
  let found = false;
  walk(root, (node) => {
    if (!found && test(node)) found = true;
    return !found;
  });
  return found;
}

export function returned(fn: Node): Node {
  if (!fn?.body) return undefined;
  if (fn.body.type !== "BlockStatement") return unwrap(fn.body);
  let result: Node;
  walk(fn.body, (node) => {
    if (node !== fn.body && isFunction(node)) return false;
    if (node.type === "ReturnStatement") result = unwrap(node.argument);
    return;
  });
  return result;
}

export const nameOf = (node: Node): string => {
  if (!node) return "";
  if (node.type === "Identifier" || node.type === "PrivateIdentifier") return node.name;
  if (node.type === "Literal") return String(node.value);
  if (node.type === "TSQualifiedName") return `${nameOf(node.left)}.${nameOf(node.right)}`;
  if (node.type === "MemberExpression") return nameOf(node.property);
  if (node.type === "ThisExpression") return "this";
  return "";
};

export const callee = (call: Node): string => nameOf(unwrap(call?.callee));
export const isTable = (call: Node): boolean =>
  call?.type === "CallExpression" &&
  /^(pgTable|table)$/.test(callee(call)) &&
  typeof call.arguments[0]?.value === "string";
export const receiver = (call: Node): string => {
  const target = unwrap(call?.callee);
  return target?.type === "MemberExpression" ? nameOf(unwrap(target.object)) : "";
};

export function typeNames(node: Node): string[] {
  const names: string[] = [];
  walk(node, (item) => {
    if (item.type === "TSTypeReference") names.push(nameOf(item.typeName));
    if (item.type === "TSClassImplements" || item.type === "TSInterfaceHeritage") names.push(nameOf(item.expression));
  });
  return names;
}

export const annotation = (fn: Node): Node => fn?.returnType?.typeAnnotation;

export function contractOf(item: Declaration): string {
  if (item.kind === "class") return nameOf(item.node.implements?.[0]?.expression);
  if (item.kind !== "function") return "";
  const type = annotation(item.value);
  return type?.type === "TSTypeReference" ? nameOf(type.typeName) : "";
}

export function members(item: Declaration): { name: string; fn: Node; node: Node }[] {
  if (item.kind === "class") {
    return item.node.body.body
      .filter((node: Node) => node.type === "MethodDefinition" && node.kind !== "constructor")
      .map((node: Node) => ({ name: nameOf(node.key), fn: node.value, node }));
  }
  const result = returned(item.value);
  if (result?.type !== "ObjectExpression") return [];
  return result.properties
    .filter((node: Node) => node.type === "Property")
    .map((node: Node) => ({ name: nameOf(node.key), fn: unwrap(node.value), node }));
}

export function rootName(node: Node): string {
  let current = unwrap(node);
  while (current) {
    if (current.type === "CallExpression") current = unwrap(current.callee);
    else if (current.type === "MemberExpression") {
      const object = unwrap(current.object);
      if (object?.type === "Identifier") return object.name;
      if (object?.type === "ThisExpression") return nameOf(current.property);
      current = object;
    } else return nameOf(current);
  }
  return "";
}
