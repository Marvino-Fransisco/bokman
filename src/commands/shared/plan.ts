import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { sourceOf, toDisk } from "../../linter/layout";

export class Plan {
  readonly lines: string[] = [];
  readonly target: string;
  readonly dryRun: boolean;
  readonly source: string;

  constructor(target: string, dryRun: boolean) {
    this.target = target;
    this.dryRun = dryRun;
    this.source = sourceOf(target);
  }

  at(file: string): string {
    return toDisk(file, this.source);
  }

  note(sign: "+" | "~" | "=" | "!" | "-", text: string): void {
    this.lines.push(`${sign} ${text}`);
  }

  exists(file: string): boolean {
    return existsSync(path.join(this.target, this.at(file)));
  }

  read(file: string): string {
    return readFileSync(path.join(this.target, this.at(file)), "utf8");
  }

  write(file: string, content: string): void {
    this.note(this.exists(file) ? "~" : "+", this.at(file));
    if (this.dryRun) return;
    const full = path.join(this.target, this.at(file));
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, content);
  }

  remove(file: string, quiet = false): void {
    if (!quiet) this.note("-", this.at(file));
    if (this.dryRun) return;
    rmSync(path.join(this.target, this.at(file)));
    this.prune(path.dirname(this.at(file)));
  }

  prune(directory: string): void {
    for (let current = directory; current !== "."; current = path.dirname(current)) {
      const full = path.join(this.target, current);
      if (!existsSync(full)) continue;
      if (readdirSync(full).length > 0) return;
      rmdirSync(full);
    }
  }

  json(file: string, change: (value: any) => void): void {
    const before = this.exists(file) ? this.read(file) : "";
    const value = JSON.parse(before.trim() || "{}");
    change(value);
    const empty = Object.keys(value).length === 0;
    const after = JSON.stringify(value, null, 2) + "\n";
    if (empty && before) this.remove(file);
    else if (!empty && JSON.stringify(JSON.parse(before.trim() || "{}")) !== JSON.stringify(value))
      this.write(file, after);
  }

  create(file: string, content: string): boolean {
    if (this.exists(file)) {
      this.note("=", `${this.at(file)} kept`);
      return false;
    }
    this.write(file, content);
    return true;
  }
}

export function filesBelow(directory: string, prefix = ""): string[] {
  return readdirSync(path.join(directory, prefix), { withFileTypes: true })
    .filter((entry) => entry.name !== ".DS_Store" && entry.name !== "node_modules")
    .flatMap((entry) =>
      entry.isDirectory() ? filesBelow(directory, path.join(prefix, entry.name)) : [path.join(prefix, entry.name)],
    )
    .sort();
}
