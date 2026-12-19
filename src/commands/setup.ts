import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { packageRoot, packageSpec, UsageError } from "./context";
import { filesBelow, Plan } from "./plan";
import { installSkills } from "./skills";

export type SetupOptions = {
  target: string;
  mode?: "report" | "strict";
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

const BLOCK = /<!-- bokman:begin -->[\s\S]*?<!-- bokman:end -->/;
const RENAMED: Record<string, string> = {
  gitignore: ".gitignore",
  editorconfig: ".editorconfig",
  "prettierrc.json": ".prettierrc.json",
  "env.example": ".env.example",
};
const CONFIGS = ["js", "mjs", "cjs", "ts", "mts", "cts"].map((extension) => `eslint.config.${extension}`);

const agents = `<!-- bokman:begin -->
## Architecture

This project follows the bokman rules. Before writing code, use the \`layer-responsibilities\` skill to decide where it belongs. After every change run \`bokman check\` and the tests; \`bokman explain BKMnnn\` and the \`bokman-rules\` skill explain a violation. Never lower a severity or disable a rule to make a check pass.

End a code change with a reading order: group the files by feature, number them dependency-first, and give each its path and a one-line role.
<!-- bokman:end -->`;

const config = (mode: string) => `import bokman from "bokman";

export default bokman({
  root: import.meta.dirname,
  architecture: "${mode}",
  sonar: "${mode}",
  style: "${mode}",
});
`;

const isEmpty = (target: string) =>
  !existsSync(target) ||
  readdirSync(target).every((name) => /^(\.git|\.DS_Store|README\.md|LICENSE|\.gitignore)$/.test(name));

function manager(target: string): string {
  if (existsSync(path.join(target, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(path.join(target, "package-lock.json"))) return "npm";
  if (existsSync(path.join(target, "yarn.lock"))) return "yarn";
  return "bun";
}

function bootstrap(plan: Plan): void {
  const source = path.join(packageRoot, "template");
  for (const file of filesBelow(source))
    plan.create(RENAMED[file] ?? file, readFileSync(path.join(source, file), "utf8"));
}

const PRETTIER = "3.10.3";
const DRIZZLE = "1.0.0-rc.6";

export function addDatabase(target: string, dryRun: boolean): number {
  const plan = new Plan(path.resolve(target), dryRun);
  if (!plan.exists("shared-kernel/application/contracts/outbound/unit-of-work.ts") || !plan.exists("package.json"))
    throw new UsageError("This project has no bokman shared kernel; run bokman setup or bokman add kernel first");
  const source = path.join(packageRoot, "template-database");
  for (const file of filesBelow(source)) plan.create(file, readFileSync(path.join(source, file), "utf8"));
  const value: Manifest = JSON.parse(plan.read("package.json"));
  value.scripts = { "db:generate": "drizzle-kit generate", "db:migrate": "drizzle-kit migrate", ...value.scripts };
  value.dependencies = { "drizzle-orm": DRIZZLE, postgres: "^3.4.9", zod: "^4.5.4", ...value.dependencies };
  value.devDependencies = { "drizzle-kit": DRIZZLE, ...value.devDependencies };
  plan.write("package.json", JSON.stringify(value, null, 2) + "\n");
  const example = ".env.example";
  if (!plan.exists(example) || !plan.read(example).includes("DATABASE_URL="))
    plan.write(example, `${plan.exists(example) ? plan.read(example) : ""}DATABASE_URL=\n`);
  console.log(
    `${dryRun ? "PLAN" : "CREATED"} database\n${plan.lines.join("\n")}\nNext:\n- ${manager(plan.target)} install\n- set DATABASE_URL\n- modules added from now on get their tables and repositories`,
  );
  return 0;
}

export function addKernel(target: string, dryRun: boolean): number {
  const plan = new Plan(path.resolve(target), dryRun);
  const source = path.join(packageRoot, "template");
  for (const file of filesBelow(source).filter((item) => /^(shared-kernel|platform)\//.test(item)))
    plan.create(file, readFileSync(path.join(source, file), "utf8"));
  console.log(
    `${dryRun ? "PLAN" : "CREATED"} shared kernel and platform\n${plan.lines.join("\n")}\nNext: the platform needs elysia and zod, and imports use the @/ alias`,
  );
  return 0;
}

function manifest(plan: Plan, fresh: boolean): void {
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
  const scripts = {
    lint: "bokman check",
    ...(fresh ? { format: "bokman format" } : {}),
    typecheck: "tsc --noEmit",
    ...(fresh ? { start: "bun hosts/api/main.ts", dev: "bun --watch hosts/api/main.ts", test: "bun test" } : {}),
  };
  value.scripts = { ...scripts, ...value.scripts };
  if (fresh) value.dependencies = { elysia: "^1.4.30", zod: "^4.5.4", ...value.dependencies };
  value.devDependencies = {
    eslint: "^10.17.0",
    ...(fresh ? { "@types/bun": "^1.4.0", prettier: PRETTIER, typescript: "^7.0.2" } : {}),
    ...value.devDependencies,
  };
  if (!value.dependencies?.["bokman"]) value.devDependencies["bokman"] ??= packageSpec(plan.target);
  const after = JSON.stringify(value, null, 2) + "\n";
  if (after === before) plan.note("=", "package.json unchanged");
  else plan.write("package.json", after);
}

function instructions(plan: Plan): void {
  const before = plan.exists("AGENTS.md") ? plan.read("AGENTS.md") : "";
  const after = BLOCK.test(before)
    ? before.replace(BLOCK, () => agents)
    : `${before.trimEnd()}${before.trim() ? "\n\n" : ""}${agents}\n`;
  if (after === before) plan.note("=", "AGENTS.md unchanged");
  else plan.write("AGENTS.md", after);
  if (!plan.exists("CLAUDE.md")) plan.write("CLAUDE.md", "@AGENTS.md\n");
  else if (!plan.read("CLAUDE.md").includes("@AGENTS.md"))
    plan.write("CLAUDE.md", `${plan.read("CLAUDE.md").trimEnd()}\n\n@AGENTS.md\n`);
}

function hooks(plan: Plan): void {
  const file = ".claude/settings.json";
  const before = plan.exists(file) ? plan.read(file) : "{}";
  const hasCheck = before.includes("bokman/dist/cli.js check --hook");
  const hasGuard = /bokman\/dist\/cli\.js\W+guard/.test(before);
  if (hasCheck && hasGuard) return plan.note("=", `${file} unchanged`);
  const value = JSON.parse(before);
  value.hooks ??= {};
  if (!hasCheck)
    value.hooks.Stop = [
      ...(value.hooks.Stop ?? []),
      {
        hooks: [
          {
            type: "command",
            command: 'cd "$CLAUDE_PROJECT_DIR" && node node_modules/bokman/dist/cli.js check --hook',
            timeout: 120,
          },
        ],
      },
    ];
  if (!hasGuard)
    value.hooks.PreToolUse = [
      ...(value.hooks.PreToolUse ?? []),
      {
        matcher: "Bash|Read|Edit|Write|NotebookEdit|Glob|Grep",
        hooks: [
          { type: "command", command: 'node "$CLAUDE_PROJECT_DIR/node_modules/bokman/dist/cli.js" guard', timeout: 10 },
        ],
      },
    ];
  plan.write(file, JSON.stringify(value, null, 2) + "\n");
}

export function setup(options: SetupOptions): number {
  const target = path.resolve(options.target);
  const fresh = isEmpty(target);
  const mode = options.mode ?? (fresh ? "strict" : "report");
  const plan = new Plan(target, options.dryRun);
  if (!options.dryRun) mkdirSync(target, { recursive: true });
  if (fresh) bootstrap(plan);
  manifest(plan, fresh);
  const existing = CONFIGS.find((file) => plan.exists(file));
  if (!existing) plan.write("eslint.config.mjs", config(mode));
  else if (!plan.read(existing).includes("bokman"))
    plan.note("!", `${existing} kept: spread bokman({ root: import.meta.dirname, architecture: "${mode}" }) into it`);
  else plan.note("=", `${existing} kept`);
  installSkills(plan);
  instructions(plan);
  if (options.hooks) hooks(plan);
  console.log(
    `${options.dryRun ? "PLAN" : "SETUP"} ${fresh ? "new" : "existing"} project, ${mode} mode: ${target}\n${plan.lines.join("\n")}`,
  );
  if (options.dryRun) return 0;
  if (!fresh && plan.exists("tsconfig.json") && !plan.read("tsconfig.json").includes("bokman/tsconfig.json"))
    console.log('! tsconfig.json kept: add "extends": "bokman/tsconfig.json" for the strict compiler options');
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
