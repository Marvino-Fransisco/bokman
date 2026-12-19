import { UsageError } from "../shared/context";

export const GROUPS = ["architecture", "sonar", "style"] as const;
export type Group = (typeof GROUPS)[number];
export type Mode = "off" | "report" | "strict";
export type Modes = Record<Group, Mode>;

export const COMPONENTS = {
  rules: ["Rules", "Architecture, Sonar and style rules in eslint.config.mjs"],
  skills: ["Agent skills", "Guides for your agents: where code belongs, how to fix a rule, how to generate code"],
  format: ["Prettier", "One format for every file; bokman check fails on unformatted files"],
  database: ["PostgreSQL with Drizzle", "Connection, unit of work and migrations; generated modules get their tables"],
  hooks: ["Claude Code hooks", "Runs the check before the agent stops and keeps it out of .env files"],
  codex: ["Codex hooks", "The same two hooks for Codex, which asks you to trust them once"],
  pi: ["pi extension", "The same check and .env guard for pi; pi-lens shows the rules but does not fix code by itself"],
  debugger: ["Debugger for agents", "mcp-debugger in .mcp.json: breakpoints and variables, started with npx"],
  lsp: [
    "TypeScript language server for Claude Code",
    "Turns on the typescript-lsp plugin: definitions, references and errors",
  ],
} as const;
export type Component = keyof typeof COMPONENTS;
export const componentIds = Object.keys(COMPONENTS) as Component[];

export function parseComponents(text: string): Component[] {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      if (!(item in COMPONENTS)) throw new UsageError(`'${item}' is not a component; use ${componentIds.join(", ")}`);
      return item as Component;
    });
}

export function parseModes(text: string): Partial<Modes> {
  const modes: Partial<Modes> = {};
  for (const pair of text.split(",").filter(Boolean)) {
    const [group, mode] = pair.split("=");
    if (!GROUPS.includes(group as Group) || !/^(off|report|strict)$/.test(mode ?? ""))
      throw new UsageError(
        `'${pair}' is not a mode; use ${GROUPS.join(", ")} with off, report or strict, such as sonar=report`,
      );
    modes[group as Group] = mode as Mode;
  }
  return modes;
}
