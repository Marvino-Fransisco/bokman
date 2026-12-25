import path from "node:path";
import type { Rule } from "eslint";
import { declarations, type Declaration, type Node } from "./ast";
import { resolveImport } from "./graph";
import { locate, type Place } from "./place";
import { projectFiles, type SourceFile } from "./project";

export type Settings = {
  root: string;
  source: string;
  aliases: Record<string, string>;
  irregularPlurals: Record<string, string>;
  highRiskNames: string[];
  technicalModules: string[];
};

export type Import = {
  node: Node;
  source: string;
  target: Place | undefined;
  names: string[];
  typeOnly: boolean;
  reexport: boolean;
};

export type Scope = {
  place: Place;
  settings: Settings;
  program: Node;
  comments: Node[];
  declarations: Declaration[];
  imports: Import[];
  text(node: Node): string;
  files(): SourceFile[];
  report(node: Node, detail: string, fix?: Rule.ReportFixer): void;
};

export type BokmanRule = Rule.RuleModule & { id: string; title: string; why: string; fix: string };

type Definition = {
  id: string;
  title: string;
  why: string;
  fix: string;
  tests?: boolean;
  check: (scope: Scope) => Rule.RuleListener | void;
};

function importsOf(program: Node, file: string, settings: Settings): Import[] {
  return program.body
    .filter((node: Node) => node.source)
    .map((node: Node): Import => ({
      node,
      source: node.source.value,
      target: resolveImport(
        node.source.value,
        locate(path.relative(settings.root, file), settings.source).path,
        settings,
      ),
      names: (node.specifiers ?? []).map((item: Node) => item.local?.name ?? item.exported?.name),
      typeOnly:
        node.importKind === "type" ||
        node.exportKind === "type" ||
        (node.specifiers?.length > 0 && node.specifiers.every((item: Node) => item.importKind === "type")),
      reexport: node.type !== "ImportDeclaration",
    }));
}

export function define(definition: Definition): BokmanRule {
  const { id, title, why, fix, tests, check } = definition;
  return {
    id,
    title,
    why,
    fix,
    meta: {
      type: "problem",
      fixable: "code",
      docs: { description: title },
      schema: [],
      messages: { violation: "{{id}}: {{detail}} Why: {{why}} Fix: {{fix}}" },
    },
    create(context) {
      const settings = context.settings["bokman"] as Settings | undefined;
      if (!settings) throw new Error("bokman settings are missing: create the config with bokman({ root })");
      const relative = path.relative(settings.root, context.filename);
      if (relative.startsWith("..")) return {};
      const place = locate(relative, settings.source);
      if (place.isTest !== Boolean(tests) || place.path.includes("/migrations/")) return {};
      const program = context.sourceCode.ast as Node;
      return (
        check({
          place,
          settings,
          program,
          comments: context.sourceCode.getAllComments(),
          declarations: declarations(program),
          imports: importsOf(program, context.filename, settings),
          text: (node) => context.sourceCode.getText(node),
          files: () => projectFiles(settings.root, settings.source),
          report: (node, detail, fixer) =>
            context.report({
              node,
              messageId: "violation",
              data: { id, detail, why, fix },
              ...(fixer ? { fix: fixer } : {}),
            }),
        }) ?? {}
      );
    },
  };
}
