import { existsSync } from "node:fs";
import path from "node:path";

const SOURCE = "src";
const FOLDERS = ["hosts", "modules", "platform", "shared-kernel"];
const IN_SOURCE = new RegExp(`^(${FOLDERS.join("|")})(/|$)`);

export function sourceOf(root: string): string {
  const holds = (folder: string) => FOLDERS.some((name) => existsSync(path.join(root, folder, name)));
  return !holds(SOURCE) && holds("") ? "" : SOURCE;
}

export const toDisk = (file: string, source: string): string =>
  source !== "" && IN_SOURCE.test(file) ? `${source}/${file}` : file;

export function toLogical(file: string, source: string): string {
  const inside = source !== "" && file.startsWith(`${source}/`) ? file.slice(source.length + 1) : file;
  return inside.includes("/") ? inside : file;
}
