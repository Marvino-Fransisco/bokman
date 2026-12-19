import { spawn, spawnSync } from "node:child_process";
import { styleText } from "node:util";
import { confirm, isCancel } from "@clack/prompts";
import { UsageError } from "./context";

export type Finding = {
  level: "ok" | "warn" | "fail" | "skip";
  group: string;
  text: string;
  hint?: string | undefined;
};

type Style = Parameters<typeof styleText>[0];
const MARKS = { ok: ["green", "✔"], warn: ["yellow", "⚠"], fail: ["red", "✖"], skip: ["dim", "○"] } as const;

export const paint = (style: Style, text: string) => styleText(style, text, { stream: process.stdout });
export const interactive = () => Boolean(process.stdin.isTTY && process.stdout.isTTY && !process.env["CI"]);

export function size(bytes: number): string {
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${unit < 2 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}

export function lineOf({ level, text, hint }: Finding): string {
  const [color, mark] = MARKS[level];
  return `${paint(color, mark)} ${text}${hint ? `\n    ${paint("dim", `➜ ${hint}`)}` : ""}`;
}

export function report(findings: Finding[]): string {
  const sections = [
    ["Passed", "green", ["ok", "skip"]],
    ["Warnings", "yellow", ["warn"]],
    ["Problems, fix these first", "red", ["fail"]],
  ] as const;
  return sections
    .flatMap(([title, color, levels]) => {
      const found = findings.filter((item) => (levels as readonly string[]).includes(item.level));
      if (found.length === 0) return [];
      const groups = [...new Set(found.map((item) => item.group))].map(
        (group) =>
          `  ${paint("dim", group)}\n${found
            .filter((item) => item.group === group)
            .map((item) => `  ${lineOf(item).replaceAll("\n", "\n  ")}`)
            .join("\n")}`,
      );
      return [`${paint([color, "bold"], `${title} (${found.length})`)}\n${groups.join("\n")}`];
    })
    .join("\n\n");
}

export async function approve(question: string, yes: boolean): Promise<boolean> {
  if (yes) return true;
  if (!interactive())
    throw new UsageError("Nothing was changed: this is not a terminal, so read the plan and run it again with --yes");
  const answer = await confirm({ message: question, initialValue: false });
  if (!isCancel(answer) && answer) return true;
  console.log("Cancelled. Nothing was changed.");
  return false;
}

export function outputOf(command: string, args: string[], cwd = "."): string | undefined {
  const result = spawnSync(command, args, { cwd, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : undefined;
}

export const onPath = (command: string): boolean =>
  outputOf(process.platform === "win32" ? "where" : "which", [command]) !== undefined;

export function stream(command: string, args: string[], cwd: string, line: (text: string) => void): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
    let rest = "";
    const read = (chunk: Buffer) => {
      const lines = (rest + chunk.toString()).split(/[\r\n]+/);
      rest = lines.pop()!;
      lines.filter((item) => item.trim()).forEach(line);
    };
    child.stdout.on("data", read);
    child.stderr.on("data", read);
    child.on("error", (error) => {
      line(error.message);
      resolve(1);
    });
    child.on("close", (code) => {
      if (rest.trim()) line(rest);
      resolve(code ?? 1);
    });
  });
}
