import { spawnSync } from "node:child_process";
import { rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { toDisk } from "../linter/layout";
import { architectureRules } from "../rules/backend";
import { frontendRules } from "../rules/frontend";
import { cases, type Source } from "../../tests/cases";

await rm("dist", { recursive: true, force: true });
const result = await Bun.build({
  entrypoints: ["src/index.ts", "src/cli.ts", "src/pi.ts"],
  outdir: "dist",
  target: "node",
  format: "esm",
  external: ["eslint"],
  splitting: true,
  minify: { whitespace: true, syntax: true },
});
if (!result.success) throw new AggregateError(result.logs, "Build failed");
const { NODE_ENV: _, ...environment } = process.env;
const unset = spawnSync(
  "node",
  [
    path.resolve("dist/cli.js"),
    "reset",
    "firewall",
    "--ip",
    "127.0.0.1",
    "--redis",
    "redis://127.0.0.1:1",
    "--prefix",
    "a",
  ],
  { cwd: tmpdir(), env: environment as NodeJS.ProcessEnv, encoding: "utf8" },
);
if (!unset.stderr.startsWith("Refused: this runs only in development"))
  throw new Error("The build fixed NODE_ENV, so bokman reset would run outside development");

await writeFile(
  "dist/index.d.ts",
  `import type { ESLint, Linter, Rule } from "eslint";
export type Mode = "off" | "report" | "strict";
export type BokmanOptions = {
  root: string;
  architecture?: Mode;
  sonar?: Mode;
  style?: Mode;
  aliases?: Record<string, string>;
  irregularPlurals?: Record<string, string>;
  highRiskNames?: string[];
  technicalModules?: string[];
  ignores?: string[];
};
export type BokmanRule = Rule.RuleModule & { id: string; title: string; why: string; fix: string };
export declare const TECHNICAL_MODULES: string[];
export declare const plugin: ESLint.Plugin;
export declare const architectureRules: BokmanRule[];
export declare const frontendRules: BokmanRule[];
export declare function react(options: BokmanOptions): Linter.Config[];
export default function bokman(options: BokmanOptions): Linter.Config[];
`,
);
await mkdir("src/docs", { recursive: true });
await writeFile(
  "src/docs/rules.md",
  `# bokman rules\n\n${[...architectureRules, ...frontendRules].map((rule) => `## ${rule.id}: ${rule.title}\n\n**Why:** ${rule.why}\n\n**Fix:** ${rule.fix}\n`).join("\n")}`,
);

const example = (source: Source) => `\`\`\`ts\n// ${toDisk(source.path, "src")}\n${source.code}\n\`\`\``;
await rm("src/skills/bokman-rules", { recursive: true, force: true });
await mkdir("src/skills/bokman-rules/rules", { recursive: true });
for (const rule of architectureRules) {
  const { bad, good } = cases[rule.id]!;
  await writeFile(
    `src/skills/bokman-rules/rules/${rule.id}.md`,
    `# ${rule.id}: ${rule.title}\n\n**Why:** ${rule.why}\n\n**Wrong**\n\n${example(bad)}\n\n**Right**\n\n${example(good)}\n\n**Fix:** ${rule.fix}\n`,
  );
}
await writeFile(
  "src/skills/bokman-rules/SKILL.md",
  `---
name: bokman-rules
description: Explain and fix a BKM violation (bokman architecture rules). Use when bokman check, ESLint or the editor reports a BKMnnn rule.
---

# bokman-rules

Every BKM message carries its own \`Why:\` and \`Fix:\`. The files below add a wrong and a right example; the examples show only what the rule checks.

- Never lower a severity, ignore a file or delete code under test to silence a rule.
- Many BKM028, BKM070 and BKM017 reports at once mean the project still has another layout: use the \`legacy-refactor\` skill.
- When a message and these files disagree, the installed package is newer or older than the skills: run \`bokman setup\` again.

| Rule | Topic |
| --- | --- |
${architectureRules.map((rule) => `| [${rule.id}](rules/${rule.id}.md) | ${rule.title} |`).join("\n")}
`,
);
