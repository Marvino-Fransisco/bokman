import path from "node:path";
import type { Settings } from "./define";
import { locate, type Place } from "./place";
import type { SourceFile } from "./project";

type Resolution = Pick<Settings, "aliases" | "source">;

const IMPORT = /\bfrom\s*["']([^"']+)["']/g;
const graphs = new WeakMap<SourceFile[], Map<string, Set<string>>>();

export function resolveImport(source: string, file: string, settings: Resolution): Place | undefined {
  if (source.startsWith(".")) return locate(path.posix.join(path.posix.dirname(file), source) + ".ts", settings.source);
  const { aliases } = settings;
  const alias = Object.keys(aliases).find((prefix) => source.startsWith(prefix));
  return alias === undefined
    ? undefined
    : locate(path.posix.join(aliases[alias]!, source.slice(alias.length)) + ".ts", settings.source);
}

export function dependencyNode(place: Place): string {
  const directory = path.posix.dirname(place.path);
  const aggregate = place.folders[0];
  if (place.area !== "modules" || place.layer !== "domain" || !aggregate || /^(shared|services)$/.test(aggregate))
    return directory;
  return `modules/${place.module}/domain/${aggregate}`;
}

function sharesProject(from: Place, to: Place): boolean {
  return (
    from.area === to.area &&
    from.module === to.module &&
    /^(modules|shared-kernel)$/.test(from.area) &&
    from.layer !== "infrastructure"
  );
}

function graphOf(files: SourceFile[], settings: Resolution): Map<string, Set<string>> {
  const known = graphs.get(files);
  if (known) return known;
  const graph = new Map<string, Set<string>>();
  for (const file of files) {
    for (const match of file.text.matchAll(IMPORT)) {
      const target = resolveImport(match[1]!, file.place.path, settings);
      if (!target || !sharesProject(file.place, target)) continue;
      const node = dependencyNode(file.place);
      graph.set(node, (graph.get(node) ?? new Set()).add(dependencyNode(target)));
    }
  }
  graphs.set(files, graph);
  return graph;
}

export function cycleBetween(from: Place, to: Place, files: SourceFile[], settings: Resolution): boolean {
  const start = dependencyNode(to);
  const goal = dependencyNode(from);
  if (start === goal || !sharesProject(from, to)) return false;
  const graph = graphOf(files, settings);
  const seen = new Set<string>();
  const waiting = [start];
  while (waiting.length > 0) {
    const node = waiting.pop()!;
    if (node === goal) return true;
    if (seen.has(node)) continue;
    seen.add(node);
    waiting.push(...(graph.get(node) ?? []));
  }
  return false;
}
