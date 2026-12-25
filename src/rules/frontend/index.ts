import { existsSync } from "node:fs";
import path from "node:path";
import type { Node } from "../../linter/ast";
import { define, type BokmanRule, type Scope } from "../../linter/define";

const HOOK = /^use[A-Z]/;
const LIBRARY_INSIDE = /^bokman-ui(?:$|\/[^/]+\/)|\/bokman-ui(?:\/|$)/;
const RADIX = /^(radix-ui|@radix-ui\/)/;
const PASCAL = /^[A-Z][A-Za-z0-9]*$/;
const CONTROLS: Record<string, string> = {
  button: "Button",
  input: "Input",
  select: "Select",
  textarea: "TextArea",
  label: "Label",
};
const PALETTE =
  /(?:^|[\s:])(?:bg|text|border|ring|fill|stroke|from|via|to|divide|outline|shadow|accent|caret|decoration|placeholder)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}|\[(?:#|rgb|hsl|oklch)[^\]]*\])/;
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const pascal = (name: string) => name.replace(/(^|-)([a-z0-9])/g, (_, __, letter: string) => letter.toUpperCase());
const libraryPart = (file: string) => /^components\/([^/]+)\/([^/]+)$/.exec(file);
const isLibraryComponent = (file: string) => {
  const part = libraryPart(file);
  return part !== null && part[2] === `${part[1]}.tsx`;
};
const isApp = (file: string) => file.startsWith("src/");
const isRoute = (file: string) => /^src\/app\/(.+\/)?(page|layout|template|default)\.tsx$/.test(file);
const hasDirective = (program: Node) =>
  program.body.some((node: Node) => node.type === "ExpressionStatement" && node.expression.value === "use client");
const exported = (program: Node): Node[] =>
  program.body.flatMap((node: Node) =>
    /^Export(Named|Default)Declaration$/.test(node.type) && node.declaration ? [node.declaration] : [],
  );
const exportedNames = (program: Node): { name: string; node: Node; init: Node }[] =>
  exported(program).flatMap((node) => {
    if (node.type === "VariableDeclaration")
      return node.declarations.map((item: Node) => ({ name: item.id.name ?? "", node: item, init: item.init }));
    return node.id && node.type !== "TSInterfaceDeclaration" && node.type !== "TSTypeAliasDeclaration"
      ? [{ name: node.id.name, node, init: node }]
      : [];
  });
const calleeName = (node: Node): string => node?.callee?.name ?? node?.callee?.property?.name ?? "";
const literals = (node: Node): string[] => {
  if (node.type === "Literal") return typeof node.value === "string" ? [node.value] : [];
  return node.type === "TemplateElement" ? [node.value.raw] : [];
};

function folderFiles(scope: Scope): void {
  const part = libraryPart(scope.place.path);
  if (!part || !isLibraryComponent(scope.place.path)) return;
  const folder = path.join(scope.settings.root, "components", part[1]!);
  const missing = ["index.ts", "type.ts", `${part[1]}.stories.tsx`].filter(
    (file) => !existsSync(path.join(folder, file)),
  );
  if (missing.length > 0) scope.report(scope.program, `components/${part[1]} has no ${missing.join(" and no ")}.`);
}

function knownFile(scope: Scope): void {
  const part = libraryPart(scope.place.path);
  if (!part) {
    if (scope.place.path.startsWith("components/"))
      scope.report(scope.program, `'${scope.place.path}' is not directly inside a component folder.`);
    return;
  }
  const [, folder, file] = part;
  if (
    file !== `${folder}.tsx` &&
    file !== `${folder}.stories.tsx` &&
    !/^(index|type|variants|context|hook|resolver|constants|scale)\.ts$/.test(file!)
  )
    scope.report(scope.program, `'${file}' is not a file of the component pattern.`);
}

function publicApi(scope: Scope, name: string): void {
  const names: string[] = [];
  for (const node of scope.program.body) {
    if (node.type === "ExportNamedDeclaration" && /^\.\/[^/]+$/.test(node.source?.value ?? ""))
      names.push(...node.specifiers.map((item: Node) => item.exported.name));
    else scope.report(node, "index.ts holds more than named exports of its own folder.");
  }
  if (!names.includes(name)) scope.report(scope.program, `index.ts does not export ${name}.`);
}

export const frontendRules: BokmanRule[] = [
  define({
    id: "BKU001",
    title: "A component folder is complete",
    why: "Every component is read the same way: index.ts exports it, type.ts holds its props, variants.ts its looks, the story shows it.",
    fix: "Create it with bokman add component <name>, or add the missing file and use the names index, type, variants, context, hook, resolver, constants, scale and <name>.stories, without folders inside",
    check(scope) {
      folderFiles(scope);
      knownFile(scope);
    },
  }),
  define({
    id: "BKU002",
    title: "Variants live in variants.ts",
    why: "The looks of a component change in one place and can be reused without the component.",
    fix: "Move the cva call to variants.ts of the component",
    check: (scope) => ({
      CallExpression(node: Node) {
        if (calleeName(node) === "cva" && !/(^|\/)variants\.ts$/.test(scope.place.path))
          scope.report(node, "cva is called outside variants.ts.");
      },
    }),
  }),
  define({
    id: "BKU003",
    title: "Library components forward their ref and have a displayName",
    why: "Forms, focus handling and tooltips need the DOM element, and React DevTools shows the name.",
    fix: 'Write export const Name = forwardRef<Element, NameProps>(...) and Name.displayName = "Name"',
    check(scope) {
      const { path: file } = scope.place;
      if (!isLibraryComponent(file)) return;
      const name = pascal(libraryPart(file)![1]!);
      const component = exportedNames(scope.program).find((item) => item.name === name);
      if (!component) return scope.report(scope.program, `'${file}' does not export ${name}.`);
      if (calleeName(component.init) !== "forwardRef")
        scope.report(component.node, `'${name}' does not use forwardRef.`);
      if (!scope.text(scope.program).includes(`${name}.displayName = "${name}"`))
        scope.report(component.node, `'${name}' has no displayName.`);
    },
  }),
  define({
    id: "BKU004",
    title: "Props are named after their component",
    why: "The props of a component are found by its name, and a library component keeps them in type.ts.",
    fix: "Name the type <Component>Props; in the library move every type to type.ts",
    check(scope) {
      const { path: file } = scope.place;
      return {
        "TSInterfaceDeclaration, TSTypeAliasDeclaration"(node: Node) {
          if (libraryPart(file) && !/(^|\/)type\.ts$|\.stories\.tsx$/.test(file))
            scope.report(node, `'${node.id.name}' is declared outside type.ts.`);
        },
        "Program > ExportNamedDeclaration > FunctionDeclaration"(node: Node) {
          const annotation = node.params[0]?.typeAnnotation?.typeAnnotation;
          const name = node.id.name;
          if (!isApp(file) || !file.endsWith(".tsx") || !PASCAL.test(name) || isRoute(file) || !annotation) return;
          if (annotation.type !== "TSTypeReference" || scope.text(annotation.typeName) !== `${name}Props`)
            scope.report(annotation, `The props of '${name}' are not typed as ${name}Props.`);
        },
      };
    },
  }),
  define({
    id: "BKU005",
    title: "Colors come from design tokens",
    why: "Tokens give every screen the same colors in light and dark mode; a fixed color breaks one of them.",
    fix: "Use a token such as bg-muted, text-success or var(--chart-1), or add a token to the theme",
    check(scope) {
      const inspect = (node: Node) => {
        for (const text of literals(node))
          if (PALETTE.test(text) || HEX.test(text.trim()))
            scope.report(node, `'${text.trim().slice(0, 60)}' has a fixed color.`);
      };
      return { Literal: inspect, TemplateElement: inspect };
    },
  }),
  define({
    id: "BKU006",
    title: "Controls come from the UI library",
    why: "A raw control misses the focus ring, the sizes and the error state every other control has.",
    fix: "Import the component from bokman-ui/<name>; run bokman add ui when the project does not have it",
    check: (scope) => ({
      ImportDeclaration(node: Node) {
        if (isApp(scope.place.path) && RADIX.test(node.source.value))
          scope.report(node, `'${node.source.value}' is imported outside the UI library.`);
      },
      JSXOpeningElement(node: Node) {
        const control = CONTROLS[node.name.name];
        if (isApp(scope.place.path) && control)
          scope.report(node, `<${node.name.name}> is used instead of ${control}.`);
      },
    }),
  }),
  define({
    id: "BKU007",
    title: "One exported component per file",
    why: "A component is found by its file name and changed without touching another one.",
    fix: "Move the other component to its own file",
    check(scope) {
      const { path: file } = scope.place;
      if (!file.endsWith(".tsx") || file.endsWith(".stories.tsx") || isRoute(file)) return;
      exportedNames(scope.program)
        .filter(({ name }) => PASCAL.test(name))
        .slice(1)
        .forEach(({ name, node }) => scope.report(node, `'${name}' is a second component in this file.`));
    },
  }),
  define({
    id: "BKU008",
    title: "Class names are joined with cn",
    why: "cn lets a later class replace an earlier one; text joined by hand keeps both and the result depends on CSS order.",
    fix: "Write className={cn(base, condition && extra, className)}",
    check: (scope) => ({
      "JSXAttribute[name.name='className'] > JSXExpressionContainer"(node: Node) {
        const { expression } = node;
        if (
          (expression.type === "TemplateLiteral" && expression.expressions.length > 0) ||
          (expression.type === "BinaryExpression" && expression.operator === "+")
        )
          scope.report(node, "A class name is joined by hand.");
      },
    }),
  }),
  define({
    id: "BKU009",
    title: "Routes only compose views",
    why: "A route that holds state or loads data cannot be reused or tested without Next.js.",
    fix: "Move the code to a view in src/modules/<module>/views and render it in the route",
    check(scope) {
      if (!isRoute(scope.place.path)) return;
      if (hasDirective(scope.program)) scope.report(scope.program, 'The route has "use client".');
      return {
        CallExpression(node: Node) {
          const name = calleeName(node);
          if (HOOK.test(name) || name === "fetch") scope.report(node, `The route calls ${name}.`);
        },
      };
    },
  }),
  define({
    id: "BKU010",
    title: "Modules are used through their index",
    why: "A module can change its inside when nothing outside imports its files.",
    fix: "Export it from src/modules/<module>/index.ts and import @/modules/<module>",
    check(scope) {
      const own = /^src\/modules\/([^/]+)\//.exec(scope.place.path)?.[1];
      for (const { node, source } of scope.imports) {
        const match = /^@\/modules\/([^/]+)\/.+/.exec(source) ?? /^(?:\.\.\/)+modules\/([^/]+)\/.+/.exec(source);
        if (match && match[1] !== own) scope.report(node, `'${source}' is inside another module.`);
      }
    },
  }),
  define({
    id: "BKU011",
    title: '"use client" is there when it is needed',
    why: "Hooks, event handlers and Radix only run in the browser; a directive without them sends code to the browser for nothing.",
    fix: 'Add "use client" as the first line of a file with hooks, event handlers or a radix-ui import, or remove it',
    check(scope) {
      if (!/\.tsx?$/.test(scope.place.path) || /\/index\.ts$|\.stories\.tsx$/.test(scope.place.path)) return;
      const directive = hasDirective(scope.program);
      let reason: Node;
      let client = false;
      return {
        CallExpression(node: Node) {
          const name = calleeName(node);
          if (HOOK.test(name) || name === "createContext") {
            client = true;
            if (name !== "useId") reason ??= node;
          }
        },
        ImportDeclaration(node: Node) {
          if (!RADIX.test(node.source.value) || node.importKind === "type") return;
          client = true;
          reason ??= node;
        },
        "JSXMemberExpression[property.name='Provider']"() {
          client = true;
        },
        JSXAttribute(node: Node) {
          if (node.value?.type !== "JSXExpressionContainer") return;
          if (/Function/.test(node.value.expression.type)) client = true;
          if (!/^on[A-Z]/.test(node.name.name)) return;
          client = true;
          reason ??= node;
        },
        "Program:exit"() {
          if (!directive && reason && scope.place.path.endsWith(".tsx"))
            scope.report(reason, 'This needs the browser, but the file has no "use client".');
          if (directive && !client && scope.place.path.endsWith(".tsx"))
            scope.report(scope.program, '"use client" is not needed here.');
        },
      };
    },
  }),
  define({
    id: "BKU012",
    title: "Requests live in the api folder of a module",
    why: "The address, the types and the error handling of an endpoint are written once.",
    fix: "Move the request to src/modules/<module>/api and call that function",
    check: (scope) => ({
      CallExpression(node: Node) {
        const { path: file } = scope.place;
        if (isApp(file) && node.callee.name === "fetch" && !/^src\/modules\/[^/]+\/api\//.test(file) && !isRoute(file))
          scope.report(node, "fetch is called outside api.");
      },
    }),
  }),
  define({
    id: "BKU013",
    title: "File and folder names are kebab-case",
    why: "Names that differ only in case break on Linux, and one style makes a file easy to guess.",
    fix: "Rename it, such as series-chart.tsx",
    check(scope) {
      const part = scope.place.path
        .split("/")
        .find((item) => !/^[a-z0-9]+([-.][a-z0-9]+)*$/.test(item) && !/^[([@_.].*$/.test(item));
      if (part) scope.report(scope.program, `'${part}' is not kebab-case.`);
    },
  }),
  define({
    id: "BKU014",
    title: "Inline styles only set CSS variables",
    why: "An inline style beats every class, so variants, dark mode and className no longer work.",
    fix: 'Use classes, or pass the number as a variable: style={{ "--width": value }}',
    check: (scope) => ({
      "JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property"(node: Node) {
        const name = String(node.key.value ?? node.key.name);
        if (!name.startsWith("--")) scope.report(node, `The inline style sets ${name}.`);
      },
    }),
  }),
  define({
    id: "BKU015",
    title: "A context is made in context.ts and read in hook.ts",
    why: "The shared state of a component has one definition and one hook that checks it, so nobody reads a missing context.",
    fix: "Put createContext in context.ts, its value type in type.ts and useContext in hook.ts, and call that hook",
    check(scope) {
      const part = libraryPart(scope.place.path);
      if (!part) return;
      const homes: Record<string, string> = { createContext: "context.ts", useContext: "hook.ts" };
      return {
        CallExpression(node: Node) {
          const name = calleeName(node);
          const home = homes[name];
          if (home && part[2] !== home) scope.report(node, `${name} is called outside ${home}.`);
        },
      };
    },
  }),
  define({
    id: "BKU016",
    title: "A component is used through its index",
    why: "A component can change its files when nothing outside its folder imports them.",
    fix: "Import ../<name>, export what others need from its index.ts, and keep only exports in index.ts",
    check(scope) {
      const part = libraryPart(scope.place.path);
      if (!part) return;
      for (const { node, source } of scope.imports)
        if (/^\.\.\/(?!\.\.)[^/]+\/.+/.test(source)) scope.report(node, `'${source}' is inside another component.`);
      if (part[2] !== "index.ts") return;
      for (const node of scope.program.body)
        if (!/^Export(All|Named)Declaration$/.test(node.type) || !node.source)
          scope.report(node, "index.ts holds more than exports.");
    },
  }),
  define({
    id: "BKU017",
    title: "A component has one entry point, its index.ts",
    why: "A project that only knows the public API keeps working when the inside of a component changes.",
    fix: 'Import from "bokman-ui/<name>"; in the library export the component, its props and what projects need by name from index.ts, and keep nothing else there',
    check(scope) {
      const part = libraryPart(scope.place.path);
      const inspect = (node: Node, source: unknown) => {
        if (typeof source === "string" && LIBRARY_INSIDE.test(source))
          scope.report(node, `'${source}' is inside the UI library.`);
      };
      for (const { node, source } of scope.imports) inspect(node, source);
      if (part?.[2] === "index.ts") publicApi(scope, pascal(part[1]!));
      return {
        ImportExpression: (node: Node) => inspect(node, node.source.value),
      };
    },
  }),
  define({
    id: "BKU018",
    title: "Shared UI files belong in a named folder under common",
    why: "Keeping each shared concern together makes its types and variants easy to find.",
    fix: "Use common/<name>/<file>, for example common/radius/variants.ts and common/radius/type.ts",
    check(scope) {
      const file = scope.place.path;
      if (file.startsWith("common/") && !/^common\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*\/[^/]+$/.test(file))
        scope.report(scope.program, `'${file}' is not directly inside a named common folder.`);
    },
  }),
  define({
    id: "BKU019",
    title: "A story file shows its own component",
    why: "The story is where a component is seen, clicked and measured in every state; an empty story file leaves the component unchecked.",
    fix: 'Import the component from ".", set component: <Name> on the default export and export one story per variant and state',
    check(scope) {
      const part = libraryPart(scope.place.path);
      if (!part || part[2] !== `${part[1]}.stories.tsx`) return;
      const name = pascal(part[1]!);
      if (!scope.imports.some(({ source }) => source === "."))
        scope.report(scope.program, `The story does not import ${name} from ".".`);
      if (!new RegExp(`\\bcomponent:\\s*${name}\\b`).test(scope.text(scope.program)))
        scope.report(scope.program, `The default export does not set component: ${name}.`);
      if (exportedNames(scope.program).length === 0) scope.report(scope.program, "The file exports no story.");
    },
  }),
];
