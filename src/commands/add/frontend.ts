import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse, type Root } from "postcss";
import { packageRoot, packageSpec, UsageError } from "../shared/context";
import { Plan } from "../shared/plan";
import { pascal } from "../../linter/place";

const UI = "bokman-ui";
const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const CSS = ["src/app/globals.css", "src/app/global.css", "app/globals.css", "app/global.css", "globals.css"];
const CONFIGS = ["next.config.ts", "next.config.mjs", "next.config.js"];

type Manifest = { name?: string; dependencies?: Record<string, string>; devDependencies?: Record<string, string> };

export function manifestOf(target: string): Manifest {
  const file = path.join(target, "package.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
}

export function isFrontend(target: string): boolean {
  const { dependencies, devDependencies, name } = manifestOf(target);
  return name === UI || Boolean(dependencies?.["next"] ?? dependencies?.["react"] ?? devDependencies?.["react"]);
}

function finish(plan: Plan, title: string, next: string[]): number {
  console.log(
    `${plan.dryRun ? "PLAN" : "CREATED"} ${title}\n${plan.lines.join("\n")}\nNext:\n${next.map((line) => `- ${line}`).join("\n")}`,
  );
  return 0;
}

function addStyleImports(sheet: Root): void {
  const imports = new Set<string>();
  sheet.walkAtRules("import", (rule) => {
    const name = rule.params.match(/^(?:url\(\s*)?["']?([^"'\s)]+)/)?.[1];
    if (name) imports.add(name);
  });
  const styles = `${UI}/styles.css`;
  if (!imports.has(styles)) {
    const lastImport = sheet.nodes.findLast(
      (node) => node.type === "atrule" && ["charset", "import"].includes(node.name),
    );
    const statement = `@import "${styles}";`;
    if (lastImport) lastImport.after(statement);
    else sheet.prepend(statement);
  }
  if (!imports.has("tailwindcss")) {
    const statement = '@import "tailwindcss";';
    if (sheet.first?.type === "atrule" && sheet.first.name === "charset") sheet.first.after(statement);
    else sheet.prepend(statement);
  }
}

function addPalette(sheet: Root): void {
  const defined = new Set<string>();
  sheet.walkRules((rule) => {
    if (!rule.selectors.includes(":root")) return;
    for (const node of rule.nodes) if (node.type === "decl") defined.add(node.prop);
  });
  const palette = parse(readFileSync(path.join(packageRoot, "src/ui/palette.css"), "utf8"));
  palette.walkDecls((decl) => {
    if (defined.has(decl.prop)) decl.remove();
  });
  const defaults = palette.first;
  if (defaults?.type === "rule" && defaults.nodes.length) {
    defaults.raws.before = "\n\n";
    sheet.append(defaults);
  }
}

function installStyles(plan: Plan, next: string[]): void {
  const existing = CSS.find((file) => plan.exists(file));
  const file = existing ?? (plan.exists("app") ? "app/globals.css" : "src/app/globals.css");
  const source = existing ? plan.read(file) : "";
  const sheet = parse(source);
  addStyleImports(sheet);
  addPalette(sheet);
  const result = sheet.toString();
  if (result !== source) plan.write(file, result.endsWith("\n") ? result : `${result}\n`);
  if (!existing) next.push(`import "./globals.css" in ${path.dirname(file)}/layout.tsx`);
}

export function addUi(target: string, dryRun: boolean): number {
  const plan = new Plan(path.resolve(target), dryRun);
  const manifest = manifestOf(plan.target);
  if (!manifest.dependencies?.["next"])
    throw new UsageError("bokman add ui needs a Next.js project with a package.json");
  const next: string[] = [];
  const spec = packageSpec(plan.target);
  plan.json("package.json", (value: Manifest) => {
    value.dependencies = { ...value.dependencies, [UI]: spec.startsWith("file:") ? `${spec}/src/ui` : spec };
  });
  const npmrc = plan.exists(".npmrc") ? plan.read(".npmrc") : "";
  const usesNpm = plan.exists("package-lock.json");
  if (usesNpm && !npmrc.includes("install-links")) plan.write(".npmrc", `${npmrc}install-links=true\n`);
  installStyles(plan, next);
  const config = CONFIGS.find((file) => plan.exists(file));
  const text = config ? plan.read(config) : "";
  if (config && !text.includes(UI)) {
    const changed = text.replace(/(const nextConfig(?:: NextConfig)? = \{\n)/, `$1  transpilePackages: ["${UI}"],\n`);
    if (changed === text || text.includes("transpilePackages"))
      next.push(`add "${UI}" to transpilePackages in ${config}`);
    else plan.write(config, changed);
  }
  next.push(`${usesNpm ? "npm" : "bun"} install`, `import { Button } from "${UI}/button"`);
  return finish(plan, "UI library", next);
}

export function addComponent(target: string, name: string, dryRun: boolean): number {
  const plan = new Plan(path.resolve(target), dryRun);
  if (manifestOf(plan.target).name !== UI)
    throw new UsageError(`Components are shared, so run this in the ${UI} project (the src/ui folder of bokman)`);
  if (!NAME.test(name)) throw new UsageError(`'${name}' is not kebab-case`);
  const folder = `components/${name}`;
  if (plan.exists(folder)) throw new UsageError(`${folder} already exists`);
  const type = pascal(name);
  const variants = `${type[0]!.toLowerCase()}${type.slice(1)}Variants`;
  plan.create(
    `${folder}/index.ts`,
    `export { ${type} } from "./${name}";\nexport type { ${type}Props } from "./type";\n`,
  );
  plan.create(
    `${folder}/type.ts`,
    `import type { VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import type { ${variants} } from "./variants";

export interface ${type}Props extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof ${variants}> {}
`,
  );
  plan.create(
    `${folder}/variants.ts`,
    `import { cva } from "class-variance-authority";

export const ${variants} = cva("text-foreground", {
  variants: {
    size: {
      sm: "text-sm",
      md: "text-base",
    },
  },
  defaultVariants: {
    size: "md",
  },
});
`,
  );
  plan.create(
    `${folder}/${name}.tsx`,
    `import { forwardRef } from "react";
import { cn } from "../../util";
import type { ${type}Props } from "./type";
import { ${variants} } from "./variants";

export const ${type} = forwardRef<HTMLDivElement, ${type}Props>(({ className, size, ...props }, ref) => {
  return <div ref={ref} className={cn(${variants}({ size }), className)} {...props} />;
});

${type}.displayName = "${type}";
`,
  );
  plan.create(
    `${folder}/${name}.stories.tsx`,
    `import type { Meta, StoryObj } from "@storybook/react-vite";
import { ${type} } from ".";

const meta = { component: ${type}, args: { children: "${type}" } } satisfies Meta<typeof ${type}>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
`,
  );
  return finish(plan, `component ${name}`, [
    "choose the element and the variants, and show them in the story",
    "bun run storybook",
    "bokman check",
    `install ${UI} again in the projects that use it`,
  ]);
}

export function addView(target: string, name: string, module: string | undefined, dryRun: boolean): number {
  const plan = new Plan(path.resolve(target), dryRun);
  if (!module || !NAME.test(module) || !NAME.test(name))
    throw new UsageError("Use: bokman add view <name> --module <module>, both in kebab-case");
  if (!plan.exists("src/app")) throw new UsageError("This project has no src/app folder");
  const file = `src/modules/${module}/views/${name}-view.tsx`;
  if (plan.exists(file)) throw new UsageError(`${file} already exists`);
  const type = `${pascal(name)}View`;
  plan.create(file, `export function ${type}() {\n  return <h1>${pascal(name)}</h1>;\n}\n`);
  const index = `src/modules/${module}/index.ts`;
  const before = plan.exists(index) ? plan.read(index) : "";
  const line = `export { ${type} } from "./views/${name}-view";\n`;
  plan.write(index, `${before && !before.endsWith("\n") ? `${before}\n` : before}${line}`);
  return finish(plan, `view ${name}`, [`render <${type} /> in a route of src/app`, "bokman check"]);
}
