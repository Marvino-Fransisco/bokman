import path from "node:path";
import {
  cancel,
  confirm,
  intro,
  isCancel,
  log,
  multiselect,
  note,
  outro,
  select,
  spinner,
  taskLog,
} from "@clack/prompts";
import { COMPONENTS, GROUPS, type Component, type Group, type Mode, type Modes } from "./components";
import { installedComponents, examine, machine } from "./doctor";
import { lineOf, outputOf, report, stream } from "../shared/output";
import { Plan } from "../shared/plan";
import {
  applySetup,
  currentModes,
  defaultComponents,
  eslintConfig,
  hasKernel,
  isEmpty,
  manager,
  type SetupOptions,
} from "./setup";
import { skillStates } from "./skills";

class Cancelled extends Error {}

const STEPS = 6;
const step = (number: number, title: string) =>
  log.step(`${"■".repeat(number)}${"□".repeat(STEPS - number)}  Step ${number} of ${STEPS}: ${title}`);

async function ask<T>(answer: Promise<T>): Promise<Exclude<T, symbol>> {
  const value = await answer;
  if (isCancel(value)) throw new Cancelled();
  return value as Exclude<T, symbol>;
}

function inspect(plan: Plan, fresh: boolean): boolean {
  const findings = machine(plan.target);
  findings.forEach((item) => log.message(lineOf(item)));
  log.message(
    fresh
      ? "This folder is empty: bokman writes a running API with tests"
      : "This folder has a project: your files are kept",
  );
  const changes = fresh ? "" : outputOf("git", ["status", "--porcelain", "--", "."], plan.target);
  if (changes === undefined) log.warn("This project is not in Git, so you cannot undo the changes with it");
  else if (changes) log.warn("Git has uncommitted changes; commit them first to see exactly what bokman changes");
  return findings.every((item) => item.level !== "fail");
}

async function choose(plan: Plan, fresh: boolean): Promise<Component[]> {
  const present = fresh ? [] : installedComponents(plan);
  const offered = (Object.keys(COMPONENTS) as Component[]).filter(
    (item) => item !== "database" || fresh || (hasKernel(plan) && !present.includes("database")),
  );
  return ask(
    multiselect<Component>({
      message: "What do you want? Space selects, enter continues",
      options: offered.map((value) => ({
        value,
        label: `${COMPONENTS[value][0]}${present.includes(value) ? " (set up)" : ""}`,
        hint: COMPONENTS[value][1],
      })),
      initialValues: [...new Set([...defaultComponents(fresh), ...present])].filter((item) => offered.includes(item)),
      required: true,
    }),
  );
}

async function chooseModes(plan: Plan, fresh: boolean): Promise<Partial<Modes>> {
  if (fresh) {
    log.message("Nothing to check yet, so every group starts strict");
    return {};
  }
  const { measure } = await import("../check/check");
  const progress = spinner();
  progress.start("Looking for what the rules would report; no file is changed");
  let counts: Record<Group, number> | undefined;
  try {
    counts = await measure(plan.target);
    progress.stop(GROUPS.map((group) => `${group}: ${counts![group]}`).join("   "));
  } catch (error) {
    progress.error(`The project could not be checked: ${(error as Error).message.split("\n")[0]}`);
  }
  const file = eslintConfig(plan);
  const current = file ? currentModes(plan.read(file)) : {};
  const modes: Partial<Modes> = {};
  for (const group of GROUPS) {
    const found = counts?.[group];
    modes[group] = await ask(
      select<Mode>({
        message: `${group[0]!.toUpperCase()}${group.slice(1)} rules${found === undefined ? "" : ` (${found} found)`}`,
        options: [
          { value: "report", label: "Report", hint: "warnings; nothing fails" },
          {
            value: "strict",
            label: "Strict",
            hint: found ? `bokman check fails until the ${found} are fixed` : "bokman check fails on a violation",
          },
          { value: "off", label: "Off" },
        ],
        initialValue: current[group] ?? (found === 0 ? "strict" : "report"),
      }),
    );
  }
  return modes;
}

async function decideSkills(plan: Plan): Promise<boolean> {
  const edited = skillStates(plan)
    .filter((item) => item.state === "edited")
    .map((item) => item.target);
  if (edited.length === 0) {
    log.message("Nothing to decide");
    return false;
  }
  note(edited.join("\n"), "Skills with your own changes");
  const answer = await ask(
    select({
      message: "What happens with them?",
      options: [
        { value: "keep", label: "Keep mine" },
        { value: "replace", label: "Replace them", hint: "your changes are lost unless they are in Git" },
      ],
    }),
  );
  return answer === "replace";
}

async function install(target: string): Promise<boolean> {
  const tool = manager(target);
  const output = taskLog({ title: `${tool} install`, limit: 8 });
  const code = await stream(tool, ["install"], target, (line) => output.message(line));
  if (code === 0) output.success(`${tool} install`);
  else output.error(`${tool} install failed`, { showLog: true });
  return code === 0;
}

async function steps(options: SetupOptions): Promise<number> {
  const target = path.resolve(options.target);
  const plan = new Plan(target, true);
  const fresh = isEmpty(target);
  intro("bokman setup");
  step(1, "Check your machine and project");
  log.message(target);
  if (!inspect(plan, fresh)) {
    cancel("Fix the problems above, then run bokman setup again. Nothing was changed.");
    return 1;
  }
  step(2, "Choose what to set up");
  const components = options.components ?? (await choose(plan, fresh));
  step(3, "Choose how strict the rules are");
  const fixed = options.mode !== undefined || options.modes !== undefined;
  const modes = fixed || !components.includes("rules") ? options.modes : await chooseModes(plan, fresh);
  step(4, "Decide about your own changes");
  const replaceSkills =
    options.replaceSkills ?? (components.includes("skills") && !fresh ? await decideSkills(plan) : false);
  const chosen: SetupOptions = { ...options, components, replaceSkills, ...(modes ? { modes } : {}) };
  step(5, "Review the plan");
  note(applySetup(chosen, true).plan.lines.join("\n"), "This is exactly what will happen");
  if (
    !(await ask(
      confirm({ message: options.install ? "Write these files and install the packages?" : "Write these files?" }),
    ))
  )
    throw new Cancelled();
  step(6, "Set up");
  const { plan: done } = applySetup(chosen, false);
  log.success(`${done.lines.filter((line) => /^[+~]/.test(line)).length} changes written`);
  if (!options.install) {
    outro(`Next: ${manager(target)} install, then bokman doctor`);
    return 0;
  }
  if (!(await install(target))) {
    cancel(`Fix the problem, then run ${manager(target)} install in ${target}`);
    return 1;
  }
  const findings = await examine(target);
  const open = findings.filter((item) => item.level === "fail" || item.level === "warn");
  if (open.length > 0) note(report(open), "bokman doctor");
  else log.success("bokman doctor found no problems");
  const failed = findings.some((item) => item.level === "fail");
  const go = path.relative(".", target);
  const enter = go ? `cd ${go} && ` : "";
  outro(
    failed
      ? "Set up, with problems to fix: see above"
      : fresh
        ? `Done. Next: ${enter}bokman add module <name> --aggregate <root>`
        : `Done. Next: ${enter}bokman check`,
  );
  return failed ? 1 : 0;
}

export async function wizard(options: SetupOptions): Promise<number> {
  try {
    return await steps(options);
  } catch (error) {
    if (!(error instanceof Cancelled)) throw error;
    cancel("Cancelled. Nothing was changed.");
    return 130;
  }
}
