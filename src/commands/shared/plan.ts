import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

export class Plan {
  readonly lines: string[] = [];
  readonly target: string;
  readonly dryRun: boolean;

  constructor(target: string, dryRun: boolean) {
    this.target = target;
    this.dryRun = dryRun;
  }

  note(sign: "+" | "~" | "=" | "!" | "-", text: string): void {
    this.lines.push(`${sign} ${text}`);
  }

  exists(file: string): boolean {
    return existsSync(path.join(this.target, file));
  }

  read(file: string): string {
    return readFileSync(path.join(this.target, file), "utf8");
  }

  write(file: string, content: string): void {
    this.note(this.exists(file) ? "~" : "+", file);
    if (this.dryRun) return;
    const full = path.join(this.target, file);
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, content);
  }

  remove(file: string, quiet = false): void {
    if (!quiet) this.note("-", file);
    if (this.dryRun) return;
    rmSync(path.join(this.target, file));
    this.prune(path.dirname(file));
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
      this.note("=", `${file} kept`);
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
