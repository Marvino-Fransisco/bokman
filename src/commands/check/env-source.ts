import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

export type Source = { file: string; tree: ts.SourceFile };
export type Contents = { sources: Source[]; others: { file: string; text: string }[] };

const SCRIPT = /\.[cm]?[jt]sx?$/;
const TEXT = /\.(json|jsonc|ya?ml|toml|sh|conf|prisma|xml)$|(^|\/)(Dockerfile|Makefile)[^/]*$/i;
const SKIPPED = /(^|\/)(node_modules|dist|build|coverage|migrations|\.git|\.next|\.agents|\.claude)\//;
const IGNORED = /(^|\/)(\.env[^/]*|package-lock\.json|pnpm-lock\.yaml)$/;

function listFiles(root: string): string[] {
  const listed = spawnSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 1 << 28,
  });
  if (listed.status === 0) return [...new Set(listed.stdout.split("\0").filter(Boolean))];
  const walk = (directory: string): string[] =>
    readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
      const file = path.posix.join(directory, entry.name);
      if (entry.isDirectory()) return SKIPPED.test(`${file}/`) ? [] : walk(file);
      return entry.isFile() ? [file] : [];
    });
  return walk("");
}

export function readContents(root: string): Contents {
  const contents: Contents = { sources: [], others: [] };
  for (const file of listFiles(root).sort()) {
    if (SKIPPED.test(file) || IGNORED.test(file) || !(SCRIPT.test(file) || TEXT.test(file))) continue;
    const full = path.join(root, file);
    if (!statSync(full, { throwIfNoEntry: false })?.isFile()) continue;
    const text = readFileSync(full, "utf8");
    if (SCRIPT.test(file))
      contents.sources.push({ file, tree: ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true) });
    else contents.others.push({ file, text });
  }
  return contents;
}

export function walk(node: ts.Node, visit: (node: ts.Node) => void): void {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}
