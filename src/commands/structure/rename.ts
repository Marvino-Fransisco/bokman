import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { UsageError } from "../shared/context";

type Edit = { end: number; text: string };

const isFunction = (node: ts.Node | undefined): node is ts.FunctionLikeDeclaration =>
  node !== undefined &&
  (ts.isArrowFunction(node) ||
    ts.isFunctionExpression(node) ||
    ts.isFunctionDeclaration(node) ||
    ts.isMethodDeclaration(node));

function isPromise(node: ts.SignatureDeclaration): boolean {
  const asynchronous =
    ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((item) => item.kind === ts.SyntaxKind.AsyncKeyword);
  return (
    Boolean(asynchronous) ||
    (node.type !== undefined && ts.isTypeReferenceNode(node.type) && node.type.typeName.getText() === "Promise")
  );
}

const isReturned = (node: ts.Node): boolean => {
  let current = node.parent;
  while (
    current &&
    (ts.isParenthesizedExpression(current) || ts.isAsExpression(current) || ts.isSatisfiesExpression(current))
  )
    current = current.parent;
  return (
    current !== undefined &&
    (ts.isReturnStatement(current) || ts.isArrowFunction(current) || ts.isVariableDeclaration(current))
  );
};

function names(source: ts.SourceFile): ts.Identifier[] {
  const found: ts.Identifier[] = [];
  const add = (name: ts.Node | undefined, fn: ts.SignatureDeclaration) => {
    if (name && ts.isIdentifier(name) && isPromise(fn) && !/(Async|^main)$/.test(name.text)) found.push(name);
  };
  const visit = (node: ts.Node): void => {
    if (ts.isFunctionDeclaration(node) || ts.isMethodSignature(node)) add(node.name, node);
    else if (ts.isMethodDeclaration(node) && (ts.isClassLike(node.parent) || isReturned(node.parent)))
      add(node.name, node);
    else if (ts.isVariableDeclaration(node) && isFunction(node.initializer)) add(node.name, node.initializer);
    else if (ts.isPropertyAssignment(node) && isFunction(node.initializer) && isReturned(node.parent))
      add(node.name, node.initializer);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

export function renameAsync(directory: string): number {
  const root = path.resolve(directory);
  const configuration = ts.findConfigFile(root, ts.sys.fileExists, "tsconfig.json");
  if (!configuration) throw new UsageError("No tsconfig.json was found");
  const parsed = ts.parseJsonConfigFileContent(
    ts.readConfigFile(configuration, ts.sys.readFile).config,
    ts.sys,
    path.dirname(configuration),
  );
  const host: ts.LanguageServiceHost = {
    getCompilationSettings: () => parsed.options,
    getScriptFileNames: () => parsed.fileNames,
    getScriptVersion: () => "0",
    getScriptSnapshot: (file) =>
      ts.sys.fileExists(file) ? ts.ScriptSnapshot.fromString(readFileSync(file, "utf8")) : undefined,
    getCurrentDirectory: () => root,
    getDefaultLibFileName: (options) =>
      path.join(root, "node_modules", "typescript", "lib", ts.getDefaultLibFileName(options)),
    fileExists: ts.sys.fileExists,
    readFile: ts.sys.readFile,
    readDirectory: ts.sys.readDirectory,
    directoryExists: ts.sys.directoryExists,
    getDirectories: ts.sys.getDirectories,
  };
  const service = ts.createLanguageService(host);
  const program = service.getProgram()!;
  const own = new Set(parsed.fileNames.map((file) => path.resolve(file)));
  const edits = new Map<string, Map<number, Edit>>();
  const renamed = new Set<string>();
  for (const file of parsed.fileNames) {
    if (/\.(test|spec)\.ts$/.test(file) || file.endsWith(".d.ts")) continue;
    const source = program.getSourceFile(file)!;
    for (const name of names(source)) {
      const position = name.getStart(source);
      if (edits.get(path.resolve(file))?.has(position)) continue;
      if (!service.getRenameInfo(file, position, {}).canRename) continue;
      const locations =
        service.findRenameLocations(file, position, false, false, { providePrefixAndSuffixTextForRename: true }) ?? [];
      if (locations.some((item) => !own.has(path.resolve(item.fileName)))) continue;
      renamed.add(name.text);
      for (const item of locations) {
        const target = path.resolve(item.fileName);
        const changes = edits.get(target) ?? new Map<number, Edit>();
        const both = changes.has(item.textSpan.start);
        changes.set(item.textSpan.start, {
          end: item.textSpan.start + item.textSpan.length,
          text: both ? `${name.text}Async` : `${item.prefixText ?? ""}${name.text}Async${item.suffixText ?? ""}`,
        });
        edits.set(target, changes);
      }
    }
  }
  for (const [file, changes] of edits) {
    let text = readFileSync(file, "utf8");
    for (const [start, edit] of [...changes].sort((a, b) => b[0] - a[0]))
      text = text.slice(0, start) + edit.text + text.slice(edit.end);
    writeFileSync(file, text);
  }
  console.log(`RENAMED ${renamed.size} names in ${edits.size} files: ${[...renamed].sort().join(", ")}`);
  return 0;
}
