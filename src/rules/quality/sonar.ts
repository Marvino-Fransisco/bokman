import type { Rule } from "eslint";
import { isFunction, type Node } from "../../linter/ast";

const COMPLEXITY_LIMIT = 15;
const DUPLICATE_LIMIT = 3;
const MIN_STRING_LENGTH = 10;
const MIN_FUNCTION_LINES = 3;
const CONSTANTS_FOLDER = /(^|[\\/])constants[\\/]/;

const create = (description: string, build: (context: Rule.RuleContext) => Rule.RuleListener): Rule.RuleModule => ({
  meta: { type: "suggestion", docs: { description }, schema: [] },
  create: build,
});

const children = (node: Node): Node[] =>
  Object.entries(node)
    .filter(([key]) => !/^(parent|loc|range)$/.test(key))
    .flatMap(([, value]) => (Array.isArray(value) ? value : [value]))
    .filter((value: Node) => typeof value?.type === "string");

function complexity(fn: Node): number {
  let total = 0;
  const visit = (node: Node, nesting: number, parentOperator = ""): void => {
    if (node.type === "IfStatement") {
      const chained = node.parent?.type === "IfStatement" && node.parent.alternate === node;
      total += chained ? 1 : 1 + nesting;
      visit(node.test, nesting);
      visit(node.consequent, nesting + 1);
      if (node.alternate) {
        if (node.alternate.type !== "IfStatement") total += 1;
        visit(node.alternate, node.alternate.type === "IfStatement" ? nesting : nesting + 1);
      }
      return;
    }
    if (/^(For|ForIn|ForOf|While|DoWhile|Switch)Statement$|^(CatchClause|ConditionalExpression)$/.test(node.type)) {
      total += 1 + nesting;
      children(node).forEach((child) => visit(child, nesting + 1));
      return;
    }
    if (node.type === "LogicalExpression" && node.operator !== "??") {
      if (node.operator !== parentOperator) total += 1;
      visit(node.left, nesting, node.operator);
      visit(node.right, nesting, node.operator);
      return;
    }
    if (/^(Break|Continue)Statement$/.test(node.type) && node.label) total += 1;
    children(node).forEach((child) => visit(child, isFunction(node) ? nesting + 1 : nesting));
  };
  visit(fn.body, 0);
  return total;
}

export const sonarRules: Record<string, Rule.RuleModule> = {
  s1192: create("String literals are not duplicated", (context) => {
    if (CONSTANTS_FOLDER.test(context.filename)) return {};
    const seen = new Map<string, Node[]>();
    return {
      Literal(node: Node) {
        if (typeof node.value !== "string" || node.value.length < MIN_STRING_LENGTH) return;
        if (
          /^(Import|Export|TSLiteralType|TSExternal|TSImport)/.test(node.parent.type) ||
          (node.parent.type === "Property" && node.parent.key === node)
        )
          return;
        if (
          node.parent.type === "CallExpression" &&
          node.parent.callee.name === "defineError" &&
          node.parent.arguments[0] === node
        )
          return;
        seen.set(node.value, [...(seen.get(node.value) ?? []), node]);
      },
      "Program:exit"() {
        for (const [value, nodes] of seen)
          if (nodes.length >= DUPLICATE_LIMIT)
            context.report({
              node: nodes[0],
              message: `S1192: '${value}' is repeated ${nodes.length} times; use a constant.`,
            });
      },
    };
  }),
  s3776: create("Cognitive complexity stays low", (context) => ({
    ":function"(node: Node) {
      let outer = node.parent;
      while (outer && !isFunction(outer)) outer = outer.parent;
      const value = node.body ? complexity(node) : 0;
      if (
        value > COMPLEXITY_LIMIT &&
        (!outer ||
          complexity(outer) <= COMPLEXITY_LIMIT ||
          /^(Property|MethodDefinition|ReturnStatement)$/.test(node.parent.type))
      )
        context.report({ node, message: `S3776: cognitive complexity is ${value}, the limit is ${COMPLEXITY_LIMIT}.` });
    },
  })),
  s1871: create("Branches are not duplicated", (context) => ({
    IfStatement(node: Node) {
      if (node.parent.type === "IfStatement" && node.parent.alternate === node) return;
      const seen: string[] = [];
      let current = node;
      while (current) {
        const branch = current.type === "IfStatement" ? current.consequent : current;
        const text = context.sourceCode.getText(branch);
        if (seen.includes(text) && branch.loc.end.line - branch.loc.start.line >= 2)
          context.report({ node: branch, message: "S1871: this branch repeats another one." });
        seen.push(text);
        current = current.type === "IfStatement" ? current.alternate : undefined;
      }
    },
    SwitchStatement(node: Node) {
      const seen = new Set<string>();
      for (const item of node.cases) {
        const text = item.consequent.map((child: Node) => context.sourceCode.getText(child)).join("\n");
        if (item.consequent.length > 1 && seen.has(text))
          context.report({ node: item, message: "S1871: this case repeats another one." });
        seen.add(text);
      }
    },
  })),
  s3923: create("Conditional branches differ", (context) => ({
    ConditionalExpression(node: Node) {
      if (context.sourceCode.getText(node.consequent) === context.sourceCode.getText(node.alternate))
        context.report({ node, message: "S3923: both results are the same." });
    },
    IfStatement(node: Node) {
      if (
        node.alternate &&
        node.alternate.type !== "IfStatement" &&
        context.sourceCode.getText(node.consequent) === context.sourceCode.getText(node.alternate)
      )
        context.report({ node, message: "S3923: both branches are the same." });
    },
  })),
  s4144: create("Functions are not duplicated", (context) => {
    const seen = new Map<string, Node>();
    return {
      ":function"(node: Node) {
        if (node.body?.type !== "BlockStatement" || node.loc.end.line - node.loc.start.line < MIN_FUNCTION_LINES)
          return;
        const text = context.sourceCode.getText(node.body);
        const first = seen.get(text);
        if (first)
          context.report({ node, message: `S4144: this function repeats the one on line ${first.loc.start.line}.` });
        else seen.set(text, node);
      },
    };
  }),
};
