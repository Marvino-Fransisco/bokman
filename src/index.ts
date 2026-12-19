import type { ESLint, Linter, Rule } from "eslint";
import path from "node:path";
import tseslint from "typescript-eslint";
import type { Settings } from "./define";
import { architectureRules } from "./rules/index";
import { compilerRules } from "./rules/compiler";
import { sonarRules } from "./rules/sonar";

export type Mode = "off" | "report" | "strict";

export type BokmanOptions = {
  root: string;
  architecture?: Mode;
  sonar?: Mode;
  style?: Mode;
  aliases?: Record<string, string>;
  irregularPlurals?: Record<string, string>;
  highRiskNames?: string[];
  ignores?: string[];
};

const SEVERITY = { off: "off", report: "warn", strict: "error" } as const;
const MAX_DEPTH = 3;
const MAX_FUNCTION_LINES = 80;
const TESTS = ["tests/**/*.ts", "**/*.test.ts", "**/*.spec.ts"];

export const plugin: ESLint.Plugin = {
  meta: { name: "bokman", version: "0.1.0" },
  rules: {
    ...Object.fromEntries(architectureRules.map((rule): [string, Rule.RuleModule] => [rule.id.toLowerCase(), rule])),
    ...compilerRules,
    ...sonarRules,
  },
};

export { architectureRules };

export default function bokman(options: BokmanOptions): Linter.Config[] {
  const architecture = SEVERITY[options.architecture ?? "strict"];
  const sonar = SEVERITY[options.sonar ?? "strict"];
  const style = SEVERITY[options.style ?? "strict"];
  const settings: Settings = {
    root: path.resolve(options.root),
    aliases: options.aliases ?? { "@/": "" },
    irregularPlurals: options.irregularPlurals ?? {},
    highRiskNames: options.highRiskNames ?? [],
  };
  return [
    {
      name: "bokman/ignores",
      ignores: [
        "**/node_modules/**",
        "**/dist/**",
        "**/migrations/**",
        "**/*.generated.ts",
        ...(options.ignores ?? []),
      ],
    },
    {
      name: "bokman/rules",
      files: ["**/*.ts"],
      languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: "module" },
      linterOptions: { noInlineConfig: true },
      plugins: { bokman: plugin, "@typescript-eslint": tseslint.plugin as unknown as ESLint.Plugin },
      settings: { bokman: settings },
      rules: {
        ...Object.fromEntries(architectureRules.map((rule) => [`bokman/${rule.id.toLowerCase()}`, architecture])),
        ...Object.fromEntries(Object.keys(compilerRules).map((id) => [`bokman/${id}`, architecture])),
        ...Object.fromEntries(Object.keys(sonarRules).map((id) => [`bokman/${id}`, sonar])),
        "no-empty": sonar,
        "no-magic-numbers": [
          sonar,
          {
            ignore: [-1, 0, 1],
            ignoreArrayIndexes: true,
            ignoreDefaultValues: true,
            ignoreClassFieldInitialValues: true,
          },
        ],
        "max-depth": [sonar, MAX_DEPTH],
        "max-lines-per-function": [sonar, { max: MAX_FUNCTION_LINES }],
        "@typescript-eslint/no-unused-vars": [sonar, { args: "after-used", argsIgnorePattern: "^_" }],
        "@typescript-eslint/consistent-type-imports": [style, { fixStyle: "inline-type-imports" }],
        "@typescript-eslint/naming-convention": [
          style,
          { selector: "typeLike", format: ["PascalCase"], custom: { regex: "^I[A-Z][a-z]", match: false } },
          { selector: "function", format: ["camelCase"] },
        ],
        curly: [style, "all"],
        eqeqeq: style,
        "no-var": style,
        "prefer-const": style,
        "object-shorthand": style,
        "no-useless-rename": style,
      },
    },
    {
      name: "bokman/tests",
      files: TESTS,
      rules: {
        "no-magic-numbers": "off",
        "bokman/s1192": "off",
        "bokman/s1871": "off",
        "bokman/s3923": "off",
        "bokman/s4144": "off",
      },
    },
  ];
}
