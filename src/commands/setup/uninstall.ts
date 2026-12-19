import { readFileSync } from "node:fs";
import path from "node:path";
import { HOOK_FILES, PI_LENS, removeDebugger, removeHooks, removeLanguageServer, removePi } from "./agents";
import type { Component } from "./components";
import { packageRoot } from "../shared/context";
import { installedComponents } from "./doctor";
import { LOCK, readLock, writeLock } from "./lock";
import { approve } from "../shared/output";
import { Plan } from "../shared/plan";
import { BLOCK, eslintConfig, isGenerated, manager, PRETTIER_CONFIG } from "./setup";
import { removeSkills } from "./skills";

const STRICT = "tsconfig.strict.json";

function removeRules(plan: Plan): void {
  const file = eslintConfig(plan);
  if (!file) return;
  if (isGenerated(plan.read(file))) plan.remove(file);
  else if (plan.read(file).includes("bokman"))
    plan.note("!", `${file} kept: it has your own settings, so remove bokman from it by hand`);
}

function removeFormat(plan: Plan): void {
  const created = readLock(plan)?.created?.includes(PRETTIER_CONFIG);
  if (created && plan.exists(PRETTIER_CONFIG)) plan.remove(PRETTIER_CONFIG);
  else plan.note("=", "The Prettier config is yours and stays");
}

function removeInstructions(plan: Plan): void {
  if (plan.exists("AGENTS.md") && BLOCK.test(plan.read("AGENTS.md"))) {
    const rest = plan
      .read("AGENTS.md")
      .replace(BLOCK, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    if (rest) plan.write("AGENTS.md", `${rest}\n`);
    else plan.remove("AGENTS.md");
    if (!rest && plan.exists("CLAUDE.md")) {
      const own = plan
        .read("CLAUDE.md")
        .replace(/^@AGENTS\.md\n?/m, "")
        .trim();
      if (own) plan.write("CLAUDE.md", `${own}\n`);
      else plan.remove("CLAUDE.md");
    }
  }
}

function keepCompilerOptions(plan: Plan): void {
  if (!plan.exists("tsconfig.json") || !plan.read("tsconfig.json").includes("bokman/tsconfig.json")) return;
  plan.create(STRICT, readFileSync(path.join(packageRoot, STRICT), "utf8"));
  plan.write("tsconfig.json", plan.read("tsconfig.json").replace("bokman/tsconfig.json", `./${STRICT}`));
}

function removePackages(plan: Plan, all: boolean, chosen: Set<Component>): void {
  if (!plan.exists("package.json")) return;
  const added = new Set(readLock(plan)?.packages);
  plan.json("package.json", (value) => {
    const drop = (name: string) => {
      for (const group of ["dependencies", "devDependencies"]) if (value[group]) delete value[group][name];
    };
    if (chosen.has("format") && added.has("prettier")) drop("prettier");
    if (chosen.has("rules") && added.has("eslint")) drop("eslint");
    if (all) drop("bokman");
    for (const [name, script] of Object.entries(value.scripts ?? {}))
      if (all ? /^bokman (check|format)$/.test(String(script)) : script === "bokman format" && chosen.has("format"))
        delete value.scripts[name];
    for (const group of ["scripts", "dependencies", "devDependencies"])
      if (value[group] && Object.keys(value[group]).length === 0) delete value[group];
  });
}

export function applyUninstall(plan: Plan, chosen: Set<Component>, all: boolean): void {
  if (chosen.has("hooks") && plan.exists(HOOK_FILES.claude)) removeHooks(plan, "claude");
  if (chosen.has("codex") && plan.exists(HOOK_FILES.codex)) removeHooks(plan, "codex");
  if (chosen.has("pi")) removePi(plan, readLock(plan)?.created?.includes(PI_LENS) ?? false);
  if (chosen.has("debugger")) removeDebugger(plan);
  if (chosen.has("lsp") && plan.exists(HOOK_FILES.claude)) removeLanguageServer(plan);
  if (chosen.has("rules")) removeRules(plan);
  if (chosen.has("format")) removeFormat(plan);
  if (chosen.has("skills")) removeSkills(plan);
  removePackages(plan, all, chosen);
  if (all) {
    removeInstructions(plan);
    keepCompilerOptions(plan);
    if (plan.exists(LOCK)) plan.remove(LOCK);
    return;
  }
  const lock = readLock(plan);
  const dropped = [...(chosen.has("format") ? ["prettier"] : []), ...(chosen.has("rules") ? ["eslint"] : [])];
  writeLock(plan, {
    files: chosen.has("skills") ? {} : (lock?.files ?? {}),
    packages: (lock?.packages ?? []).filter((name) => !dropped.includes(name)),
    created: (lock?.created ?? []).filter(
      (file) => !(chosen.has("format") && file === PRETTIER_CONFIG) && !(chosen.has("pi") && file === PI_LENS),
    ),
  });
}

export async function uninstall(
  directory: string,
  options: { only: Component[]; yes: boolean; dryRun: boolean },
): Promise<number> {
  const target = path.resolve(directory);
  const preview = new Plan(target, true);
  if (!readLock(preview)) {
    console.log("bokman is not set up here. Nothing was changed.");
    return 0;
  }
  const present = installedComponents(preview).filter((component) => component !== "database");
  const chosen = new Set(
    options.only.length > 0 ? present.filter((component) => options.only.includes(component)) : present,
  );
  const all = options.only.length === 0;
  applyUninstall(preview, chosen, all);
  console.log(
    `This is removed from ${target}:\n${preview.lines.join("\n")}\nYour modules, platform and shared kernel stay; they are your code.`,
  );
  if (options.dryRun) return 0;
  if (!(await approve("Remove these?", options.yes))) return 0;
  const plan = new Plan(target, false);
  applyUninstall(plan, chosen, all);
  console.log(`UNINSTALLED ${all ? "bokman" : [...chosen].join(", ")}\nNext: ${manager(target)} install`);
  return 0;
}
