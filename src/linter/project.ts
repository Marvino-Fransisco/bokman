import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { locate, type Place } from "./place";

export type SourceFile = { place: Place; text: string };

const SKIPPED = new Set(["node_modules", "dist", "migrations"]);
const FRESH_FOR_MS = 2000;
const cache = new Map<string, { readAt: number; files: SourceFile[] }>();

function read(root: string, source: string, directory: string, files: SourceFile[]): void {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || SKIPPED.has(entry.name)) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) read(root, source, full, files);
    else if (/\.ts$/.test(entry.name))
      files.push({ place: locate(path.relative(root, full), source), text: readFileSync(full, "utf8") });
  }
}

export function projectFiles(root: string, source: string): SourceFile[] {
  const known = cache.get(root);
  if (known && Date.now() - known.readAt < FRESH_FOR_MS) return known.files;
  const files: SourceFile[] = [];
  for (const area of ["modules", "shared-kernel"]) {
    try {
      read(root, source, path.join(root, source, area), files);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
  cache.set(root, { readAt: Date.now(), files });
  return files;
}
