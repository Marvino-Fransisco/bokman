import type { Plan } from "../shared/plan";

type Hook = { type: string; command: string; timeout: number };
type Entry = { matcher?: string; hooks: Hook[] };
type Event = "Stop" | "PreToolUse";
export type HookAgent = "claude" | "codex";

export const HOOK_FILES: Record<HookAgent, string> = { claude: ".claude/settings.json", codex: ".codex/hooks.json" };
export const DEBUGGER = "mcp-debugger";
export const DEBUGGER_PACKAGE = "@debugmcp/mcp-debugger@0.27.1";
export const LSP = "typescript-lsp@claude-plugins-official";
const MCP = ".mcp.json";
export const PI_EXTENSION = ".pi/extensions/bokman.js";
export const PI_LENS = ".pi-lens.json";
const PI_SOURCE = `import { fileURLToPath } from "node:url";
import bokman from "bokman/pi";

export default (pi) => bokman(pi, fileURLToPath(new URL("../..", import.meta.url)));
`;
const MARKERS: Record<Event, RegExp> = {
  Stop: /bokman\/dist\/cli\.js\W+check --hook/,
  PreToolUse: /bokman\/dist\/cli\.js\W+guard/,
};

const json = (plan: Plan, file: string) => JSON.parse((plan.exists(file) && plan.read(file).trim()) || "{}");
const isOurs = (event: Event, entry: Entry) => entry.hooks?.some((hook) => MARKERS[event].test(hook.command ?? ""));

export const hasHook = (plan: Plan, agent: HookAgent, event: Event): boolean =>
  (json(plan, HOOK_FILES[agent]).hooks?.[event] ?? []).some((entry: Entry) => isOurs(event, entry));
export const hasDebugger = (plan: Plan): boolean => json(plan, MCP).mcpServers?.[DEBUGGER] !== undefined;
export const hasLanguageServer = (plan: Plan): boolean => json(plan, HOOK_FILES.claude).enabledPlugins?.[LSP] === true;

function entries(agent: HookAgent, prefix: string): Record<Event, Entry> {
  const cli = "node_modules/bokman/dist/cli.js";
  const root = `$(git rev-parse --show-toplevel)/${prefix}`;
  if (agent === "codex")
    return {
      Stop: { hooks: [{ type: "command", command: `cd "${root}" && node ${cli} check --hook`, timeout: 120 }] },
      PreToolUse: { hooks: [{ type: "command", command: `node "${root}${cli}" guard`, timeout: 10 }] },
    };
  return {
    Stop: {
      hooks: [{ type: "command", command: `cd "$CLAUDE_PROJECT_DIR" && node ${cli} check --hook`, timeout: 120 }],
    },
    PreToolUse: {
      matcher: "Bash|Read|Edit|Write|NotebookEdit|Glob|Grep",
      hooks: [{ type: "command", command: `node "$CLAUDE_PROJECT_DIR/${cli}" guard`, timeout: 10 }],
    },
  };
}

export function installHooks(plan: Plan, agent: HookAgent, prefix = ""): void {
  const file = HOOK_FILES[agent];
  const wanted = entries(agent, prefix);
  const missing = (["Stop", "PreToolUse"] as const).filter((event) => !hasHook(plan, agent, event));
  if (missing.length === 0) return plan.note("=", `${file} unchanged`);
  plan.json(file, (value) => {
    value.hooks ??= {};
    for (const event of missing) value.hooks[event] = [...(value.hooks[event] ?? []), wanted[event]];
  });
}

export function removeHooks(plan: Plan, agent: HookAgent): void {
  plan.json(HOOK_FILES[agent], (value) => {
    for (const event of ["Stop", "PreToolUse"] as const) {
      const rest = (value.hooks?.[event] ?? [])
        .map((entry: Entry) => ({
          ...entry,
          hooks: (entry.hooks ?? []).filter((hook) => !MARKERS[event].test(hook.command ?? "")),
        }))
        .filter((entry: Entry) => entry.hooks.length > 0);
      if (rest.length > 0) value.hooks[event] = rest;
      else if (value.hooks) delete value.hooks[event];
    }
    if (value.hooks && Object.keys(value.hooks).length === 0) delete value.hooks;
  });
}

export const hasPi = (plan: Plan): boolean => plan.exists(PI_EXTENSION);
export const piFixesCode = (plan: Plan): boolean => json(plan, PI_LENS).autofix?.enabled !== false;

export function installPi(plan: Plan): boolean {
  if (hasPi(plan) && plan.read(PI_EXTENSION) === PI_SOURCE) plan.note("=", `${PI_EXTENSION} unchanged`);
  else plan.write(PI_EXTENSION, PI_SOURCE);
  if (json(plan, PI_LENS).autofix?.enabled !== undefined) {
    plan.note("=", `${PI_LENS} keeps its own autofix setting`);
    return false;
  }
  plan.json(PI_LENS, (value) => {
    value.autofix = { ...value.autofix, enabled: false };
  });
  return true;
}

export function removePi(plan: Plan, ownsLens: boolean): void {
  if (hasPi(plan)) plan.remove(PI_EXTENSION);
  if (!ownsLens || !plan.exists(PI_LENS)) return;
  plan.json(PI_LENS, (value) => {
    delete value.autofix?.enabled;
    if (value.autofix && Object.keys(value.autofix).length === 0) delete value.autofix;
  });
}

export function installDebugger(plan: Plan): void {
  if (hasDebugger(plan)) return plan.note("=", `${MCP} unchanged`);
  plan.json(MCP, (value) => {
    value.mcpServers = { ...value.mcpServers, [DEBUGGER]: { command: "npx", args: ["-y", DEBUGGER_PACKAGE, "stdio"] } };
  });
}

export function removeDebugger(plan: Plan): void {
  plan.json(MCP, (value) => {
    delete value.mcpServers?.[DEBUGGER];
    if (value.mcpServers && Object.keys(value.mcpServers).length === 0) delete value.mcpServers;
  });
}

export function installLanguageServer(plan: Plan): void {
  if (hasLanguageServer(plan)) return plan.note("=", `${HOOK_FILES.claude} already turns on ${LSP}`);
  plan.json(HOOK_FILES.claude, (value) => {
    value.enabledPlugins = { ...value.enabledPlugins, [LSP]: true };
  });
}

export function removeLanguageServer(plan: Plan): void {
  plan.json(HOOK_FILES.claude, (value) => {
    delete value.enabledPlugins?.[LSP];
    if (value.enabledPlugins && Object.keys(value.enabledPlugins).length === 0) delete value.enabledPlugins;
  });
}
