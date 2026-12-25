import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { installDebugger, installHooks, installLanguageServer, installPi, PI_LENS } from "./agents";
import type { Component, Mode, Modes } from "./components";
import { GROUPS } from "./components";
import { packageRoot, packageSpec, UsageError } from "../shared/context";
import { readLock, writeLock } from "./lock";
import { isFrontend } from "../add/frontend";
import { filesBelow, Plan } from "../shared/plan";
import { installSkills } from "./skills";

export type SetupOptions = {
  target: string;
  mode?: "report" | "strict";
  modes?: Partial<Modes>;
  components?: readonly Component[];
  replaceSkills?: boolean;
  dryRun: boolean;
  install: boolean;
  hooks: boolean;
};

type Manifest = {
  name?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  [key: string]: unknown;
};

export const BLOCK = /<!-- bokman:begin -->[\s\S]*?<!-- bokman:end -->/;
export const PRETTIER_CONFIG = ".prettierrc.json";
const RENAMED: Record<string, string> = {
  gitignore: ".gitignore",
  editorconfig: ".editorconfig",
  "prettierrc.json": PRETTIER_CONFIG,
  "env.example": ".env.example",
};
const CONFIGS = ["js", "mjs", "cjs", "ts", "mts", "cts"].map((extension) => `eslint.config.${extension}`);
const PRETTIER = "3.10.3";
const DRIZZLE = "1.0.0-rc.6";
const KERNEL_PACKAGES = { elysia: "^1.4.30", zod: "^4.5.4" };

const agents = `<!-- bokman:begin -->
## Architecture

This project follows the bokman rules. Before writing code, use the \`layer-responsibilities\` skill to decide where it belongs. After every change run \`bokman check\` and the tests; \`bokman explain BKMnnn\` and the \`bokman-rules\` skill explain a violation. Never lower a severity or disable a rule to make a check pass.

End a code change with a reading order: group the files by feature, number them dependency-first, and give each its path and a one-line role.
<!-- bokman:end -->`;

const frontendAgents = agents
  .replace("## Architecture", "## Frontend")
  .replace(
    "use the `layer-responsibilities` skill to decide where it belongs",
    "use the `bokman-frontend` skill to decide where it belongs",
  )
  .replace(
    "and the tests; `bokman explain BKMnnn` and the `bokman-rules` skill explain",
    "and the build; `bokman explain BKUnnn` explains",
  );

const config = (modes: Modes, frontend = false) => `import ${frontend ? "{ react }" : "bokman"} from "bokman";

export default ${frontend ? "react" : "bokman"}({
  root: import.meta.dirname,
${GROUPS.map((group) => `  ${group}: "${modes[group]}",`).join("\n")}
});
`;
const modePattern = (group: string) => new RegExp(`(\\b${group}:\\s*")(off|report|strict)(")`);

export const eslintConfig = (plan: Plan) => CONFIGS.find((file) => plan.exists(file));
export function currentModes(text: string): Partial<Modes> {
  return Object.fromEntries(
    GROUPS.flatMap((group) => {
      const mode = modePattern(group).exec(text)?.[2];
      return mode ? [[group, mode as Mode]] : [];
    }),
  );
}
export const isGenerated = (text: string) => {
  const modes = currentModes(text);
  return GROUPS.every((group) => modes[group]) && [config(modes as Modes), config(modes as Modes, true)].includes(text);
};

export const isEmpty = (target: string) =>
  !existsSync(target) ||
  readdirSync(target).every((name) => /^(\.git|\.DS_Store|README\.md|LICENSE|\.gitignore)$/.test(name));

export function manager(target: string): string {
  if (existsSync(path.join(target, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(path.join(target, "package-lock.json"))) return "npm";
  if (existsSync(path.join(target, "yarn.lock"))) return "yarn";
  return "bun";
}

function bootstrap(plan: Plan, formatted: boolean): void {
  const source = path.join(packageRoot, "src", "templates", "project");
  for (const file of filesBelow(source).filter((item) => formatted || item !== "prettierrc.json"))
    plan.create(RENAMED[file] ?? file, readFileSync(path.join(source, file), "utf8"));
}

export const hasKernel = (plan: Plan) => plan.exists("shared-kernel/application/contracts/outbound/unit-of-work.ts");

const rooted = (text: string, plan: Plan) =>
  text.replace(/"\.\/(modules\/)/g, (_, folder: string) => `"./${plan.at(folder)}`);

function databaseFiles(plan: Plan): void {
  const source = path.join(packageRoot, "src", "templates", "database");
  for (const file of filesBelow(source)) plan.create(file, rooted(readFileSync(path.join(source, file), "utf8"), plan));
  const example = ".env.example";
  if (!plan.exists(example) || !plan.read(example).includes("DATABASE_URL="))
    plan.write(example, `${plan.exists(example) ? plan.read(example) : ""}DATABASE_URL=\n`);
}

function databasePackages(value: Manifest): void {
  value.scripts = { "db:generate": "drizzle-kit generate", "db:migrate": "drizzle-kit migrate", ...value.scripts };
  value.dependencies = { "drizzle-orm": DRIZZLE, postgres: "^3.4.9", zod: "^4.5.4", ...value.dependencies };
  value.devDependencies = { "drizzle-kit": DRIZZLE, ...value.devDependencies };
}

export function addDatabase(target: string, dryRun: boolean): number {
  const plan = new Plan(path.resolve(target), dryRun);
  if (!hasKernel(plan) || !plan.exists("package.json"))
    throw new UsageError("This project has no bokman shared kernel; run bokman setup or bokman add kernel first");
  databaseFiles(plan);
  plan.json("package.json", databasePackages);
  console.log(
    `${dryRun ? "PLAN" : "CREATED"} database\n${plan.lines.join("\n")}\nNext:\n- ${manager(plan.target)} install\n- set DATABASE_URL\n- modules added from now on get their tables and repositories`,
  );
  return 0;
}

export function addKernel(target: string, dryRun: boolean): number {
  const plan = new Plan(path.resolve(target), dryRun);
  const source = path.join(packageRoot, "src", "templates", "project");
  for (const file of filesBelow(source).filter((item) => /^(shared-kernel|hosts\/api\/http)\//.test(item)))
    plan.create(file, readFileSync(path.join(source, file), "utf8"));
  if (plan.exists("package.json"))
    plan.json("package.json", (value: Manifest) => {
      value.dependencies = { ...KERNEL_PACKAGES, ...value.dependencies };
    });
  console.log(
    `${dryRun ? "PLAN" : "CREATED"} shared kernel and HTTP pipeline\n${plan.lines.join("\n")}\nNext:\n- ${manager(plan.target)} install\n- imports use the @/ alias, so tsconfig.json needs "paths": { "@/*": ["./${plan.source ? `${plan.source}/` : ""}*"] }`,
  );
  return 0;
}

function manifest(plan: Plan, fresh: boolean, has: (component: Component) => boolean): string[] {
  const before = plan.exists("package.json") ? plan.read("package.json") : undefined;
  const value: Manifest = before
    ? JSON.parse(before)
    : {
        name: path
          .basename(plan.target)
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-"),
        private: true,
        type: "module",
      };
  const known = new Set(Object.keys({ ...value.dependencies, ...value.devDependencies }));
  value.scripts = {
    ...(has("rules") ? { lint: "bokman check" } : {}),
    ...(has("format") ? { format: "bokman format" } : {}),
    ...(fresh
      ? {
          typecheck: "tsc --noEmit",
          start: `bun ${plan.at("hosts/api/main.ts")}`,
          dev: `bun --watch ${plan.at("hosts/api/main.ts")}`,
          test: "bun test",
        }
      : {}),
    ...value.scripts,
  };
  if (fresh) value.dependencies = { ...KERNEL_PACKAGES, ...value.dependencies };
  value.devDependencies = {
    ...(has("rules") ? { eslint: "^10.17.0" } : {}),
    ...(has("format") && !value.dependencies?.["prettier"] ? { prettier: PRETTIER } : {}),
    ...(fresh ? { "@types/bun": "^1.4.0", typescript: "^7.0.2" } : {}),
    ...value.devDependencies,
  };
  if (!value.dependencies?.["bokman"]) value.devDependencies["bokman"] ??= packageSpec(plan.target);
  if (has("database")) databasePackages(value);
  const after = JSON.stringify(value, null, 2) + "\n";
  if (after === before) plan.note("=", "package.json unchanged");
  else plan.write("package.json", after);
  return ["eslint", "prettier"].filter((name) => !known.has(name) && value.devDependencies?.[name]);
}

function instructions(plan: Plan): void {
  const block = isFrontend(plan.target) ? frontendAgents : agents;
  const before = plan.exists("AGENTS.md") ? plan.read("AGENTS.md") : "";
  const after = BLOCK.test(before)
    ? before.replace(BLOCK, () => block)
    : `${before.trimEnd()}${before.trim() ? "\n\n" : ""}${block}\n`;
  if (after === before) plan.note("=", "AGENTS.md unchanged");
  else plan.write("AGENTS.md", after);
  if (!plan.exists("CLAUDE.md")) plan.write("CLAUDE.md", "@AGENTS.md\n");
  else if (!plan.read("CLAUDE.md").includes("@AGENTS.md"))
    plan.write("CLAUDE.md", `${plan.read("CLAUDE.md").trimEnd()}\n\n@AGENTS.md\n`);
}

function rules(plan: Plan, options: SetupOptions, fallback: Mode): void {
  const existing = eslintConfig(plan);
  const wanted = Object.fromEntries(
    GROUPS.flatMap((group) => {
      const mode = options.modes?.[group] ?? options.mode;
      return mode ? [[group, mode]] : [];
    }),
  ) as Partial<Modes>;
  if (!existing)
    return plan.write(
      "eslint.config.mjs",
      config({ architecture: fallback, sonar: fallback, style: fallback, ...wanted }, isFrontend(plan.target)),
    );
  const before = plan.read(existing);
  if (!before.includes("bokman"))
    return plan.note(
      "!",
      `${existing} kept: spread bokman({ root: import.meta.dirname, architecture: "${fallback}" }) into it`,
    );
  const after = GROUPS.reduce(
    (text, group) =>
      wanted[group] ? text.replace(modePattern(group), (_, start, __, end) => start + wanted[group] + end) : text,
    before,
  );
  const missed = GROUPS.filter((group) => wanted[group] && !modePattern(group).test(before));
  if (missed.length > 0) plan.note("!", `${existing} sets no mode for ${missed.join(", ")}: change it by hand`);
  if (after === before) plan.note("=", `${existing} kept`);
  else plan.write(existing, after);
}

function format(plan: Plan): boolean {
  const existing = readdirSync(plan.target).find((name) =>
    /^(\.prettierrc(\..+)?|prettier\.config\.[cm]?[jt]s)$/.test(name),
  );
  if (existing) {
    plan.note("=", `${existing} kept`);
    return false;
  }
  return plan.create(
    PRETTIER_CONFIG,
    readFileSync(path.join(packageRoot, "src", "templates", "project", "prettierrc.json"), "utf8"),
  );
}

function gitPrefix(target: string): string {
  const result = spawnSync("git", ["rev-parse", "--show-prefix"], {
    cwd: existsSync(target) ? target : ".",
    encoding: "utf8",
  });
  return result.status === 0 ? result.stdout.trim() : "";
}

export const defaultComponents = (fresh: boolean): Component[] =>
  fresh ? ["rules", "skills", "format"] : ["rules", "skills"];

export function applySetup(options: SetupOptions, dryRun: boolean): { plan: Plan; fresh: boolean; modes: string } {
  const target = path.resolve(options.target);
  const fresh = isEmpty(target);
  const mode = options.mode ?? (fresh ? "strict" : "report");
  const chosen = new Set<Component>(options.components ?? defaultComponents(fresh));
  if (options.hooks) chosen.add("hooks");
  const has = (component: Component) => chosen.has(component);
  const plan = new Plan(target, dryRun);
  if (has("database") && !fresh && !hasKernel(plan))
    throw new UsageError("The database component needs the bokman shared kernel; run bokman add kernel first");
  if (!dryRun) mkdirSync(target, { recursive: true });
  const lock = readLock(plan);
  const created = new Set(lock?.created);
  if (fresh) bootstrap(plan, has("format"));
  if (has("database")) databaseFiles(plan);
  const packages = new Set([...(lock?.packages ?? []), ...manifest(plan, fresh, has)]);
  if (has("rules")) rules(plan, options, mode);
  if (has("format") && (fresh ? existsSync(target) && plan.exists(PRETTIER_CONFIG) : format(plan)))
    created.add(PRETTIER_CONFIG);
  const files = has("skills") ? installSkills(plan, options.replaceSkills) : (lock?.files ?? {});
  instructions(plan);
  if (has("hooks")) installHooks(plan, "claude");
  if (has("codex")) installHooks(plan, "codex", gitPrefix(target));
  if (has("pi") && installPi(plan)) created.add(PI_LENS);
  if (has("debugger")) installDebugger(plan);
  if (has("lsp")) installLanguageServer(plan);
  writeLock(plan, { files, packages: [...packages], created: [...created] });
  if (!fresh && plan.exists("tsconfig.json") && !plan.read("tsconfig.json").includes("bokman/tsconfig.json"))
    plan.note("!", 'tsconfig.json kept: add "extends": "bokman/tsconfig.json" for the strict compiler options');
  const file = eslintConfig(plan);
  const modes = file ? currentModes(plan.read(file)) : {};
  const text = GROUPS.flatMap((group) => (modes[group] ? [`${group} ${modes[group]}`] : [])).join(", ");
  return { plan, fresh, modes: text || `every group ${mode}` };
}

export function setup(options: SetupOptions): number {
  const { plan, fresh, modes } = applySetup(options, options.dryRun);
  const { target } = plan;
  console.log(
    `${options.dryRun ? "PLAN" : "SETUP"} ${fresh ? "new" : "existing"} project in ${target} (${modes})\n${plan.lines.join("\n")}`,
  );
  if (options.dryRun) return 0;
  const tool = manager(target);
  if (!options.install) {
    console.log(`Next: ${tool} install`);
    return 0;
  }
  const result = spawnSync(tool, ["install"], { cwd: target, stdio: "inherit" });
  if (result.status !== 0) {
    console.error(`${tool} install failed; fix it and run it again in ${target}`);
    return 1;
  }
  console.log("Next: bokman check");
  return 0;
}
