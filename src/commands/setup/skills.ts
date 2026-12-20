import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, readlinkSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { packageRoot } from "../shared/context";
import { isFrontend } from "../add/frontend";
import { readLock } from "./lock";
import { filesBelow, type Plan } from "../shared/plan";

export const SKILLS = ".agents/skills";
const LINKS = ".claude/skills";
const source = path.join(packageRoot, "src", "skills");
const hash = (text: string) => createHash("sha256").update(text).digest("hex");

const FRONTEND = /^bokman-(frontend|check)(\/|\\)/;
const skillFiles = (target: string) =>
  filesBelow(source).filter((file) => (isFrontend(target) ? FRONTEND.test(file) : !file.startsWith("bokman-frontend")));

export type SkillState = { file: string; target: string; state: "missing" | "current" | "outdated" | "edited" };

export function skillStates(plan: Plan): SkillState[] {
  const known = readLock(plan)?.files ?? {};
  return skillFiles(plan.target).map((file) => {
    const target = path.posix.join(SKILLS, file);
    if (!plan.exists(target)) return { file, target, state: "missing" };
    const current = plan.read(target);
    if (current === readFileSync(path.join(source, file), "utf8")) return { file, target, state: "current" };
    return { file, target, state: hash(current) === known[target] ? "outdated" : "edited" };
  });
}

export function linkState(plan: Plan): "folder" | "link" | "missing" | "broken" {
  const full = path.join(plan.target, LINKS);
  try {
    if (!lstatSync(full).isSymbolicLink()) return "folder";
    return path.resolve(path.dirname(full), readlinkSync(full)) === path.join(plan.target, SKILLS) ? "link" : "broken";
  } catch {
    return "missing";
  }
}

const names = (plan: Plan) => [...new Set(skillFiles(plan.target).map((file) => file.split(path.sep)[0]!))];

function link(plan: Plan, file: string, to: string): void {
  const full = path.join(plan.target, file);
  if (present(full)) return;
  plan.note("+", `${file} -> ${to}`);
  if (plan.dryRun) return;
  mkdirSync(path.dirname(full), { recursive: true });
  symlinkSync(to, full);
}

function present(full: string): boolean {
  try {
    lstatSync(full);
    return true;
  } catch {
    return false;
  }
}

export function installSkills(plan: Plan, replaceEdited = false): Record<string, string> {
  const known = readLock(plan)?.files ?? {};
  const files: Record<string, string> = {};
  let written = 0;
  let same = 0;
  for (const { file, target, state } of skillStates(plan)) {
    if (state === "edited" && !replaceEdited) {
      plan.note("!", `${target} kept: it was changed in this project`);
      if (known[target]) files[target] = known[target];
      continue;
    }
    const content = readFileSync(path.join(source, file), "utf8");
    files[target] = hash(content);
    if (state === "current") {
      same += 1;
      continue;
    }
    written += 1;
    if (plan.dryRun) continue;
    mkdirSync(path.dirname(path.join(plan.target, target)), { recursive: true });
    writeFileSync(path.join(plan.target, target), content);
  }
  plan.note(
    written > 0 ? "+" : "=",
    `${SKILLS}: ${names(plan).length} skills (${written} files written, ${same} unchanged)`,
  );
  if (linkState(plan) === "folder")
    names(plan).forEach((name) => link(plan, `${LINKS}/${name}`, `../../${SKILLS}/${name}`));
  else link(plan, LINKS, `../${SKILLS}`);
  return files;
}

export function removeSkills(plan: Plan): void {
  const known = readLock(plan)?.files ?? {};
  let removed = 0;
  for (const [file, recorded] of Object.entries(known)) {
    if (!plan.exists(file)) continue;
    if (hash(plan.read(file)) === recorded) {
      plan.remove(file, true);
      removed += 1;
    } else plan.note("!", `${file} kept: it was changed in this project`);
  }
  if (removed > 0) plan.note("-", `${SKILLS}: ${removed} files`);
  const links =
    linkState(plan) === "folder"
      ? names(plan).map((name) => `${LINKS}/${name}`)
      : linkState(plan) === "link"
        ? [LINKS]
        : [];
  for (const file of links) {
    const full = path.join(plan.target, file);
    const skill = path.join(plan.target, SKILLS, file === LINKS ? "" : path.basename(file));
    if (
      !present(full) ||
      !lstatSync(full).isSymbolicLink() ||
      path.resolve(path.dirname(full), readlinkSync(full)) !== path.resolve(skill)
    )
      continue;
    if (!plan.dryRun && present(skill)) continue;
    plan.note("-", file);
    if (plan.dryRun) continue;
    unlinkSync(full);
    plan.prune(path.dirname(file));
  }
}
