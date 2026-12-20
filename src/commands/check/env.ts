import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { UsageError } from "../shared/context";
import { type Contents, readContents, walk } from "./env-source";
import { listEnv } from "./env-list";
import { isSecretEnvPath } from "./guard";

type Key = { file: string; line: number; name: string };

const RUNTIME =
  /^(NODE_|BUN_|NPM_|NEXT_TELEMETRY|COMPOSE_|DOCKER_|OTEL_)|^(TZ|CI|NO_COLOR|FORCE_COLOR|PG(HOST|PORT|USER|PASSWORD|DATABASE|SSLMODE))$/i;
const WORD = /[A-Za-z_]\w*/g;
const KEY = /^\s*(?:export\s+)?([A-Za-z_][\w.-]*)\s*=\s*(.*)$/;

function keysOf(root: string, file: string): Key[] {
  const keys: Key[] = [];
  let closing = "";
  readFileSync(path.join(root, file), "utf8")
    .split(/\r?\n/)
    .forEach((line, index) => {
      if (closing) {
        if (line.includes(closing)) closing = "";
        return;
      }
      const match = KEY.exec(line);
      if (!match) return;
      keys.push({ file, line: index + 1, name: match[1]! });
      const quote = match[2]!.charAt(0);
      if (/["'`]/.test(quote) && !match[2]!.slice(1).includes(quote)) closing = quote;
    });
  return keys;
}

function wordsOf({ sources, others }: Contents): Set<string> {
  const words = new Set<string>();
  const add = (text: string) => text.match(WORD)?.forEach((word) => words.add(word));
  for (const { tree } of sources)
    walk(tree, (node) => {
      if (ts.isIdentifier(node) || ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) add(node.text);
    });
  for (const { text } of others) add(text.replace(/^\s*(#|\/\/).*$/gm, ""));
  return words;
}

export function checkEnv(directory: string, list: boolean): number {
  const root = path.resolve(directory);
  if (!statSync(root, { throwIfNoEntry: false })?.isDirectory()) throw new UsageError(`${directory} is not a folder`);
  if (list) return listEnv(readContents(root));
  const files = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && isSecretEnvPath(entry.name))
    .map((entry) => entry.name)
    .sort();
  if (files.length === 0) {
    console.log(`ENV SKIPPED: no .env file in ${root}`);
    return 0;
  }
  const keys = files.flatMap((file) => keysOf(root, file));
  const words = wordsOf(readContents(root));
  const unused = keys.filter(({ name }) => !RUNTIME.test(name) && !words.has(name));
  const place = files.join(", ");
  if (unused.length === 0) {
    console.log(`ENV OK: ${keys.length} key(s) in ${place}, all used`);
    return 0;
  }
  console.log(
    `ENV WARNING: ${unused.length} of ${keys.length} key(s) in ${place} look unused; check the spelling or remove them`,
  );
  for (const { file, line, name } of unused) console.log(`  ${file}:${line}  ${name}`);
  return 0;
}
