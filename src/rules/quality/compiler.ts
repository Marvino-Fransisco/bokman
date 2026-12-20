import type { Rule } from "eslint";
import { callee, isFunction, nameOf, receiver, some, typeNames, type Node } from "../../linter/ast";
import type { Settings } from "../../linter/define";
import { isOutbound, isPublicApi, isRepositoryContract } from "../../linter/place";
import { projectFiles } from "../../linter/project";

const CONTRACT_METHOD = /(\w+Async)\s*\([^)]*AbortSignal/g;

const create = (description: string, build: (context: Rule.RuleContext) => Rule.RuleListener): Rule.RuleModule => ({
  meta: { type: "problem", docs: { description }, schema: [] },
  create: build,
});

function cancellable({ root, source }: Settings): Set<string> {
  const names = new Set(["fetch"]);
  for (const { place, text } of projectFiles(root, source)) {
    if (isOutbound(place) || isRepositoryContract(place) || isPublicApi(place))
      for (const match of text.matchAll(CONTRACT_METHOD)) names.add(match[1]!);
  }
  return names;
}

function signalOf(node: Node): string | undefined {
  for (let current = node.parent; current; current = current.parent) {
    const parameter =
      isFunction(current) && current.params.find((item: Node) => typeNames(item).includes("AbortSignal"));
    if (parameter) return nameOf(parameter.type === "AssignmentPattern" ? parameter.left : parameter);
  }
  return undefined;
}

export const compilerRules: Record<string, Rule.RuleModule> = {
  ca2016: create("The AbortSignal is passed on", (context) => {
    const names = cancellable(context.settings["bokman"] as Settings);
    return {
      CallExpression(node: Node) {
        if (!names.has(callee(node))) return;
        const signal = signalOf(node);
        if (!signal || node.arguments.some((argument: Node) => some(argument, (item) => /signal/i.test(nameOf(item)))))
          return;
        context.report({
          node,
          message: `CA2016: ${callee(node)} can be cancelled but does not receive '${signal}'. Why: the work goes on after the caller gave up. Fix: pass ${signal} as the last argument.`,
        });
      },
    };
  }),
  ca2254: create("Log messages are constants", (context) => ({
    CallExpression(node: Node) {
      if (!/^(logger|log)$/.test(receiver(node)) || !/^(trace|debug|info|warn|error|fatal)$/.test(callee(node))) return;
      const built = node.arguments.find(
        (item: Node) =>
          (item.type === "TemplateLiteral" && item.expressions.length > 0) ||
          (item.type === "BinaryExpression" && item.operator === "+"),
      );
      if (built)
        context.report({
          node: built,
          message:
            "CA2254: the log message is assembled at runtime. Why: log services group events by their message, so a changing message cannot be searched or counted. Fix: use a constant message and pass the values as fields.",
        });
    },
  })),
};
