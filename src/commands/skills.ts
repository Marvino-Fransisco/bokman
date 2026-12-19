import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { packageRoot, version } from "./context";
import { filesBelow, type Plan } from "./plan";

const LOCK = ".agents/bokman.json";
const SKILLS = ".agents/skills";
const hash = (text: string) => createHash("sha256").update(text).digest("hex");

function present(file: string): boolean {
  try {
    lstatSync(file);
    return true;
  } catch {
    return false;
  }
}

function link(plan: Plan, file: string, to: string): void {
  const full = path.join(plan.target, file);
  if (present(full)) return;
  plan.note("+", `${file} -> ${to}`);
  if (plan.dryRun) return;
  mkdirSync(path.dirname(full), { recursive: true });
  symlinkSync(to, full);
}

export function installSkills(plan: Plan): void {
  const source = path.join(packageRoot, "skills");
  const known: Record<string, string> = plan.exists(LOCK) ? JSON.parse(plan.read(LOCK)).files : {};
  const files: Record<string, string> = {};
  let written = 0;
  let same = 0;
  const quiet = filesBelow(source);
  for (const file of quiet) {
    const target = path.posix.join(SKILLS, file);
    const content = readFileSync(path.join(source, file), "utf8");
    const current = plan.exists(target) ? plan.read(target) : undefined;
    if (current !== undefined && current !== content && hash(current) !== known[target]) {
      plan.note("!", `${target} kept: it was changed in this project`);
      if (known[target]) files[target] = known[target];
      continue;
    }
    files[target] = hash(content);
    if (current === content) same += 1;
    else {
      written += 1;
      if (!plan.dryRun) {
        mkdirSync(path.dirname(path.join(plan.target, target)), { recursive: true });
        writeFileSync(path.join(plan.target, target), content);
      }
    }
  }
  const names = [...new Set(quiet.map((file) => file.split(path.sep)[0]!))];
  plan.note(written > 0 ? "+" : "=", `${SKILLS}: ${names.length} skills (${written} files written, ${same} unchanged)`);
  const lock = JSON.stringify({ version, files }, null, 2) + "\n";
  if (!plan.exists(LOCK) || plan.read(LOCK) !== lock) plan.write(LOCK, lock);
  if (present(path.join(plan.target, ".claude/skills"))) {
    if (!lstatSync(path.join(plan.target, ".claude/skills")).isSymbolicLink())
      names.forEach((name) => link(plan, `.claude/skills/${name}`, `../../${SKILLS}/${name}`));
  } else link(plan, ".claude/skills", `../${SKILLS}`);
}
