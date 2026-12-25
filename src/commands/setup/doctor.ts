import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import {
  DEBUGGER_PACKAGE,
  HOOK_FILES,
  hasDebugger,
  hasHook,
  hasLanguageServer,
  hasPi,
  LSP,
  type HookAgent,
  PI_EXTENSION,
  PI_LENS,
  piFixesCode,
} from "./agents";
import { COMPONENTS, GROUPS, type Component } from "./components";
import { packageRoot, version } from "../shared/context";
import { LOCK, readLock } from "./lock";
import { type Finding, onPath, outputOf, paint, report } from "../shared/output";
import { Plan } from "../shared/plan";
import { BLOCK, currentModes, eslintConfig, manager } from "./setup";
import { linkState, SKILLS, skillStates } from "./skills";

const NODE = 22;
const CLI = "node_modules/bokman/dist/cli.js";

class Findings {
  readonly all: Finding[] = [];
  private readonly group: string;

  constructor(group: string) {
    this.group = group;
  }

  add(passed: boolean, good: string, bad: string, hint?: string, level: "warn" | "fail" = "fail"): boolean {
    this.all.push(
      passed ? { level: "ok", group: this.group, text: good } : { level, group: this.group, text: bad, hint },
    );
    return passed;
  }
}

export function machine(target: string): Finding[] {
  const found = new Findings("Machine");
  const node = process.versions.node;
  found.add(
    Number(node.split(".")[0]) >= NODE,
    `Node.js ${node}`,
    `Node.js ${node} is older than ${NODE}`,
    "https://nodejs.org",
  );
  const tool = manager(target);
  const installed = outputOf(tool, ["--version"]);
  found.add(installed !== undefined, `${tool} ${installed}`, `${tool} is not on the PATH`, `install ${tool}`);
  const git = outputOf("git", ["--version"]);
  found.add(git !== undefined, git ?? "", "Git is not on the PATH", "https://git-scm.com", "warn");
  return found.all;
}

const digest = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");

function project(plan: Plan): Finding[] {
  const found = new Findings("Project");
  const install = `${manager(plan.target)} install`;
  if (!found.add(plan.exists("package.json"), "package.json", "There is no package.json here", "bokman setup"))
    return found.all;
  const lock = readLock(plan);
  if (
    !found.add(
      lock !== undefined,
      `Set up with bokman ${lock?.version}`,
      `bokman is not set up here (${LOCK} is missing)`,
      "bokman setup",
    )
  )
    return found.all;
  found.add(
    lock!.version === version,
    `This command is bokman ${version}`,
    `Set up with bokman ${lock!.version}, this command is ${version}`,
    "bokman setup",
    "warn",
  );
  if (
    found.add(
      plan.exists(CLI),
      "bokman is installed in the project",
      "bokman is not installed in node_modules",
      install,
    )
  ) {
    const own = path.join(packageRoot, "dist", "cli.js");
    if (existsSync(own))
      found.add(
        digest(own) === digest(path.join(plan.target, CLI)),
        "The project uses the same build as this command",
        "The project uses another build of bokman than this command",
        `${install} --force`,
        "warn",
      );
  }
  found.add(
    BLOCK.test(plan.exists("AGENTS.md") ? plan.read("AGENTS.md") : ""),
    "AGENTS.md has the bokman block",
    "AGENTS.md has no bokman block",
    "bokman setup",
  );
  found.add(
    plan.exists("CLAUDE.md") && plan.read("CLAUDE.md").includes("@AGENTS.md"),
    "CLAUDE.md reads AGENTS.md",
    "CLAUDE.md does not read AGENTS.md",
    "bokman setup",
  );
  return found.all;
}

function skills(plan: Plan): Finding[] {
  const found = new Findings(COMPONENTS.skills[0]);
  const states = skillStates(plan);
  const named = (state: string) => [
    ...new Set(states.filter((item) => item.state === state).map((item) => item.file.split("/")[0]!)),
  ];
  const missing = named("missing");
  const count = new Set(states.map((item) => item.file.split("/")[0])).size;
  found.add(
    missing.length === 0,
    `${count} skills in ${SKILLS}`,
    `Missing from ${SKILLS}: ${missing.join(", ")}`,
    "bokman setup",
  );
  const outdated = named("outdated");
  if (outdated.length > 0)
    found.add(false, "", `Older than this command: ${outdated.join(", ")}`, "bokman setup", "warn");
  const edited = named("edited");
  if (edited.length > 0)
    found.add(
      false,
      "",
      `Changed in this project: ${edited.join(", ")}`,
      "bokman setup keeps them; --skills-conflict override replaces them",
      "warn",
    );
  const link = linkState(plan);
  found.add(
    link === "link" || link === "folder",
    link === "folder"
      ? ".claude/skills is your own folder; the skills are linked into it"
      : `.claude/skills points to ${SKILLS}`,
    `.claude/skills does not reach ${SKILLS}`,
    "remove .claude/skills when it is a broken link, then bokman setup",
  );
  return found.all;
}

async function rules(plan: Plan): Promise<Finding[]> {
  const found = new Findings(COMPONENTS.rules[0]);
  const file = eslintConfig(plan);
  if (
    !found.add(
      file !== undefined && plan.read(file).includes("bokman"),
      `${file} uses bokman`,
      file ? `${file} does not use bokman` : "There is no eslint.config file",
      "bokman setup",
    )
  )
    return found.all;
  const modes = currentModes(plan.read(file!));
  const text = GROUPS.map((group) => `${group} ${modes[group] ?? "strict"}`).join(", ");
  found.add(
    GROUPS.every((group) => (modes[group] ?? "strict") === "strict"),
    `Modes: ${text}`,
    `Modes: ${text}; only strict stops a change`,
    "bokman setup --strict when the warnings are gone",
    "warn",
  );
  try {
    const { ESLint } = await import("eslint");
    const active = await new ESLint({ cwd: plan.target }).calculateConfigForFile(
      plan.at("modules/sample/domain/samples/sample.entity.ts"),
    );
    const on = Object.keys(active?.rules ?? {}).filter((rule) => rule.startsWith("bokman/")).length;
    found.add(
      on > 0,
      `ESLint loads ${on} bokman rules`,
      `ESLint loads no bokman rule for ${plan.at("modules")}/**/*.ts`,
      `check ${file}`,
    );
  } catch (error) {
    found.add(
      false,
      "",
      `ESLint cannot load ${file}: ${(error as Error).message.split("\n")[0]}`,
      `${manager(plan.target)} install`,
    );
  }
  if (plan.exists("tsconfig.json"))
    found.add(
      /bokman\/tsconfig\.json|"noUncheckedIndexedAccess"\s*:\s*true/.test(plan.read("tsconfig.json")),
      "tsconfig.json has the strict options",
      "tsconfig.json does not use the strict options",
      'add "extends": "bokman/tsconfig.json"',
      "warn",
    );
  return found.all;
}

function format(plan: Plan): Finding[] {
  const found = new Findings(COMPONENTS.format[0]);
  const installed = plan.exists("node_modules/prettier/package.json")
    ? JSON.parse(plan.read("node_modules/prettier/package.json")).version
    : undefined;
  found.add(
    installed !== undefined,
    `Prettier ${installed}`,
    "Prettier has a config but is not installed",
    `${manager(plan.target)} install`,
  );
  return found.all;
}

function hooks(plan: Plan, agent: HookAgent): Finding[] {
  const found = new Findings(COMPONENTS[agent === "claude" ? "hooks" : "codex"][0]);
  const fix = `bokman setup --only ${agent === "claude" ? "hooks" : "codex"}`;
  found.add(
    hasHook(plan, agent, "Stop"),
    `Check before the agent stops, in ${HOOK_FILES[agent]}`,
    `${HOOK_FILES[agent]} does not run the check`,
    fix,
  );
  found.add(hasHook(plan, agent, "PreToolUse"), ".env guard", `${HOOK_FILES[agent]} does not run the .env guard`, fix);
  return found.all;
}

function piAgent(plan: Plan): Finding[] {
  const found = new Findings(COMPONENTS.pi[0]);
  found.add(
    plan.read(PI_EXTENSION).includes("bokman/pi"),
    `Check and .env guard in ${PI_EXTENSION}; pi loads it once you trust the project`,
    `${PI_EXTENSION} does not load bokman`,
    "bokman setup --only pi",
  );
  found.add(
    !piFixesCode(plan),
    "pi-lens reports and does not fix code by itself",
    `${PI_LENS} lets pi-lens change code by itself`,
    'set "autofix": { "enabled": false }',
    "warn",
  );
  const packages = outputOf("pi", ["list"]);
  found.add(packages !== undefined, "pi is on the PATH", "pi is not on the PATH", "https://pi.dev", "warn");
  if (packages !== undefined)
    found.add(
      packages.includes("pi-lens"),
      "pi-lens is installed",
      "pi-lens is not installed, so pi sees a violation only when it stops",
      "pi install npm:pi-lens",
      "warn",
    );
  return found.all;
}

function agentTools(plan: Plan, component: "debugger" | "lsp"): Finding[] {
  const found = new Findings(COMPONENTS[component][0]);
  if (component === "debugger") {
    found.add(
      plan.read(".mcp.json").includes(DEBUGGER_PACKAGE),
      `.mcp.json starts ${DEBUGGER_PACKAGE}`,
      `.mcp.json starts another version than ${DEBUGGER_PACKAGE}`,
      "change it in .mcp.json",
      "warn",
    );
    found.add(onPath("npx"), "npx is on the PATH", "npx is not on the PATH", "https://nodejs.org");
    return found.all;
  }
  const file = path.join(homedir(), ".claude", "plugins", "installed_plugins.json");
  const installed = existsSync(file) && JSON.parse(readFileSync(file, "utf8")).plugins?.[LSP] !== undefined;
  found.add(
    installed,
    `The plugin ${LSP} is installed`,
    `The plugin ${LSP} is not installed on this machine`,
    `claude plugin install ${LSP}`,
    "warn",
  );
  found.add(
    onPath("typescript-language-server"),
    "typescript-language-server is on the PATH",
    "typescript-language-server is not on the PATH",
    "npm install -g typescript-language-server typescript",
  );
  return found.all;
}

export function installedComponents(plan: Plan): Component[] {
  const config = eslintConfig(plan);
  const present: Record<Component, boolean> = {
    rules: config !== undefined && plan.read(config).includes("bokman"),
    skills: Object.keys(readLock(plan)?.files ?? {}).length > 0,
    format: [".prettierrc.json", ".prettierrc", "prettier.config.js", "prettier.config.mjs"].some((file) =>
      plan.exists(file),
    ),
    database: plan.exists("modules/persistence/api/public/unit-of-work.ts"),
    hooks: hasHook(plan, "claude", "Stop") || hasHook(plan, "claude", "PreToolUse"),
    codex: hasHook(plan, "codex", "Stop") || hasHook(plan, "codex", "PreToolUse"),
    pi: hasPi(plan),
    debugger: hasDebugger(plan),
    lsp: hasLanguageServer(plan),
  };
  return (Object.keys(present) as Component[]).filter((component) => present[component]);
}

async function checkComponent(plan: Plan, component: Component): Promise<Finding[]> {
  if (component === "rules") return rules(plan);
  if (component === "skills") return skills(plan);
  if (component === "format") return format(plan);
  if (component === "hooks") return hooks(plan, "claude");
  if (component === "codex") return hooks(plan, "codex");
  if (component === "pi") return piAgent(plan);
  if (component === "database") return [];
  return agentTools(plan, component);
}

export async function examine(directory: string, only: Component[] = []): Promise<Finding[]> {
  const plan = new Plan(path.resolve(directory), true);
  const base = project(plan);
  if (!readLock(plan)) return [...machine(plan.target), ...base];
  const present = installedComponents(plan);
  const findings = only.length > 0 ? [] : [...machine(plan.target), ...base];
  const required: Component[] = ["rules", "skills"];
  for (const component of Object.keys(COMPONENTS) as Component[]) {
    const wanted =
      only.length > 0 ? only.includes(component) : present.includes(component) || required.includes(component);
    if (wanted && (present.includes(component) || required.includes(component)))
      findings.push(...(await checkComponent(plan, component)));
    else if (only.length === 0 || wanted)
      findings.push({
        level: "skip",
        group: "Not set up (optional)",
        text: `${COMPONENTS[component][0]}: bokman setup --only ${component}`,
      });
  }
  return findings;
}

export async function doctor(directory: string, only: Component[]): Promise<number> {
  const findings = await examine(directory, only);
  const count = (level: Finding["level"]) => findings.filter((item) => item.level === level).length;
  console.log(`${report(findings)}\n`);
  console.log(
    `DOCTOR ${count("fail") > 0 ? "FAILED" : "OK"}: ${paint("green", `${count("ok")} passed`)}, ${paint("yellow", `${count("warn")} warnings`)}, ${paint("red", `${count("fail")} problems`)}`,
  );
  return count("fail") > 0 ? 1 : 0;
}
