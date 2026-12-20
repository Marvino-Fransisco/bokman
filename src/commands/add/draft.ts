import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { UsageError } from "../shared/context";
import { Plan } from "../shared/plan";
import { spaced } from "../shared/spaced";

const SKIPPED = new Set(["node_modules", "dist", "migrations"]);

export class Draft {
  readonly next: string[] = [];
  private readonly texts = new Map<string, string>();
  private readonly plan: Plan;

  constructor(target: string, dryRun: boolean) {
    this.plan = new Plan(path.resolve(target), dryRun);
  }

  at(file: string): string {
    return this.plan.at(file);
  }

  exists(file: string): boolean {
    return this.texts.has(file) || this.plan.exists(file);
  }

  read(file: string): string {
    if (!this.exists(file)) throw new UsageError(`${this.at(file)} does not exist; nothing was changed`);
    return this.texts.get(file) ?? this.plan.read(file);
  }

  create(file: string, text: string): void {
    if (this.exists(file)) throw new UsageError(`${this.at(file)} already exists; nothing was changed`);
    this.texts.set(file, text);
  }

  set(file: string, text: string): void {
    if (!this.exists(file) || this.read(file) !== text) this.texts.set(file, text);
  }

  change(file: string, edit: (text: string) => string | undefined, otherwise: string): boolean {
    const after = this.exists(file) ? edit(this.read(file)) : undefined;
    if (after === undefined) this.next.push(otherwise);
    else this.set(file, after);
    return after !== undefined;
  }

  isNew(file: string): boolean {
    return this.texts.has(file) && !this.plan.exists(file);
  }

  files(folder: string): string[] {
    const found = new Set([...this.texts.keys()].filter((file) => file.startsWith(`${folder}/`)));
    const visit = (directory: string): void => {
      const full = path.join(this.plan.target, this.at(directory));
      if (!existsSync(full)) return;
      for (const entry of readdirSync(full, { withFileTypes: true })) {
        if (entry.name.startsWith(".") || SKIPPED.has(entry.name)) continue;
        const file = `${directory}/${entry.name}`;
        if (entry.isDirectory()) visit(file);
        else if (entry.name.endsWith(".ts")) found.add(file);
      }
    };
    visit(folder);
    return [...found].sort();
  }

  commit(title: string): number {
    for (const [file, text] of this.texts) this.plan.write(file, text);
    const prettier = path.join(this.plan.target, "node_modules", ".bin", "prettier");
    const code = [...this.texts.keys()].filter((file) => /\.(ts|js|json)$/.test(file)).map((file) => this.at(file));
    if (!this.plan.dryRun && code.length > 0 && existsSync(prettier))
      spawnSync(prettier, ["--write", "--log-level", "silent", ...code], { cwd: this.plan.target });
    for (const file of this.plan.dryRun ? [] : code.filter((item) => item.endsWith(".ts"))) {
      const full = path.join(this.plan.target, file);
      writeFileSync(full, spaced(readFileSync(full, "utf8")));
    }
    const next =
      this.next.length > 0 ? `\nNext:\n${[...new Set(this.next)].map((item) => `- ${item}`).join("\n")}` : "";
    console.log(`${this.plan.dryRun ? "PLAN" : "CREATED"} ${title}\n${this.plan.lines.join("\n")}${next}`);
    return 0;
  }
}
