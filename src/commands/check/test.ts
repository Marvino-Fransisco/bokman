import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { sourceOf, toDisk } from "../../linter/layout";
import { kebab } from "../../linter/place";
import { UsageError } from "../shared/context";
import { onPath, stream } from "../shared/output";
import { manager } from "../setup/setup";

const STRYKER = "@stryker-mutator/core@10.2.0";
const THRESHOLDS = { high: 80, low: 60, break: 50 };
const REPORTS = "reports/mutation";
const SCENARIOS = "tests/performance";
const BREACHED = 99;

export function runTests(args: string[]): number {
  if (!existsSync("package.json")) throw new UsageError("There is no package.json here");
  const script: string | undefined = JSON.parse(readFileSync("package.json", "utf8")).scripts?.test;
  const bun = !script || /^bun test\b/.test(script);
  const command = bun
    ? ["bun", "test", "--only-failures", ...(script?.split(/\s+/).slice(2) ?? []), ...args]
    : [manager("."), "run", "test", ...(args.length > 0 ? ["--", ...args] : [])];
  return spawnSync(command[0]!, command.slice(1), { stdio: "inherit" }).status ?? 1;
}

const modulesFolder = () => toDisk("modules", sourceOf("."));

const suites = (module: string) =>
  ["domain", "application"].map((layer) => `tests/${module}/${layer}`).filter((folder) => existsSync(folder));

function scoreOf(file: string): number | undefined {
  if (!existsSync(file)) return undefined;
  const result = JSON.parse(readFileSync(file, "utf8")) as { files: Record<string, { mutants: { status: string }[] }> };
  const states = Object.values(result.files).flatMap((item) => item.mutants.map((mutant) => mutant.status));
  const killed = states.filter((state) => state === "Killed" || state === "Timeout").length;
  const missed = states.filter((state) => state === "Survived" || state === "NoCoverage").length;
  return killed + missed === 0 ? undefined : Math.round((killed / (killed + missed)) * 1000) / 10;
}

async function mutateModule(module: string): Promise<boolean> {
  const folder = `${REPORTS}/${module}`;
  mkdirSync(folder, { recursive: true });
  const config = `${folder}/stryker.json`;
  const settings = {
    testRunner: "command",
    commandRunner: { command: `bun test ${suites(module).join(" ")}` },
    mutate: ["domain", "application"].map((layer) => `${modulesFolder()}/${module}/${layer}/**/*.ts`),
    ignorePatterns: [".agents", ".claude", ".codex", "dist", "reports", "coverage"],
    thresholds: THRESHOLDS,
    reporters: ["json", "html"],
    jsonReporter: { fileName: `${folder}/mutation.json` },
    htmlReporter: { fileName: `${folder}/mutation.html` },
    allowEmpty: true,
  };
  writeFileSync(config, JSON.stringify(settings, null, 2) + "\n");
  console.log(`Mutating ${module} (domain, application); this can take minutes`);
  const local = "node_modules/.bin/stryker";
  const [command, ...args] = existsSync(local) ? [local] : ["npx", "-y", "-p", STRYKER, "stryker"];
  const output: string[] = [];
  const code = await stream(command!, [...args, "run", config], ".", (line) => output.push(line));
  const score = scoreOf(`${folder}/mutation.json`);
  if (score === undefined) {
    const red = output.some((line) => /initial test run/i.test(line) && /fail|error/i.test(line));
    console.log(
      `✖ ${module}: Stryker gave no score\n${output
        .slice(-12)
        .map((line) => `    ${line}`)
        .join("\n")}`,
    );
    if (red) console.log(`  ➜ the tests must pass first: bun test ${suites(module).join(" ")}`);
    return false;
  }
  const passed = code === 0 && score >= THRESHOLDS.break;
  console.log(
    `${passed ? "✔" : "✖"} ${module}: mutation score ${score}%${passed ? "" : `, below ${THRESHOLDS.break}%`}\n  report: ${folder}/mutation.html`,
  );
  if (!passed) console.log("  ➜ add assertions for what the report marks as Survived");
  return passed;
}

function ignoreReports(): void {
  if (!existsSync(".gitignore")) return;
  const lines = readFileSync(".gitignore", "utf8").split("\n");
  const missing = ["reports", ".stryker-tmp"].filter(
    (name) => !lines.some((line) => line.replace(/^\/|\/$/g, "") === name),
  );
  if (missing.length === 0) return;
  writeFileSync(".gitignore", `${lines.join("\n").trimEnd()}\n${missing.join("\n")}\n`);
  console.log(`~ .gitignore: ${missing.join(", ")}`);
}

export async function mutate(chosen?: string): Promise<number> {
  const folder = modulesFolder();
  if (!existsSync(folder))
    throw new UsageError(`bokman test mutate works on ${folder}/<module>; there is no ${folder} folder here`);
  const all = readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && suites(entry.name).length > 0)
    .map((entry) => entry.name);
  if (all.length === 0)
    throw new UsageError("No module has tests in tests/<module>/domain or tests/<module>/application");
  const module = chosen && kebab(chosen);
  if (module && !all.includes(module))
    throw new UsageError(`${module} has no domain or application tests; modules with tests: ${all.join(", ")}`);
  ignoreReports();
  let passed = true;
  for (const name of module ? [module] : all) passed = (await mutateModule(name)) && passed;
  return passed ? 0 : 1;
}

export function perf(name: string | undefined, options: { baseUrl?: string; token?: string; env: string[] }): number {
  const scenarios = existsSync(SCENARIOS)
    ? readdirSync(SCENARIOS)
        .filter((file) => file.endsWith(".js"))
        .map((file) => file.slice(0, -3))
    : [];
  if (scenarios.length === 0)
    throw new UsageError(`There is no scenario in ${SCENARIOS}; write one with bokman add test perf <name>`);
  const scenario = name && kebab(name);
  if (!scenario || !scenarios.includes(scenario)) throw new UsageError(`Choose a scenario: ${scenarios.join(", ")}`);
  if (!options.baseUrl)
    throw new UsageError(`Start the API, then: bokman test perf ${scenario} --base-url http://localhost:3000`);
  if (!onPath("docker") || spawnSync("docker", ["info"], { stdio: "ignore" }).status !== 0)
    throw new UsageError("k6 runs in Docker; start Docker and run it again");
  const url = options.baseUrl.replace(/^(https?:\/\/)(localhost|127\.0\.0\.1)(?=[:/]|$)/, "$1host.docker.internal");
  const token = options.token ?? process.env["AUTH_TOKEN"];
  const variables = [`BASE_URL=${url}`, ...options.env].flatMap((pair) => ["-e", pair]);
  const folder = path.resolve(SCENARIOS);
  const status = spawnSync(
    "docker",
    [
      "run",
      "--rm",
      "-i",
      "--add-host=host.docker.internal:host-gateway",
      "-v",
      `${folder}:/scripts:ro`,
      ...variables,
      ...(token ? ["-e", "AUTH_TOKEN"] : []),
      "grafana/k6",
      "run",
      "--quiet",
      `/scripts/${scenario}.js`,
    ],
    { stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, ...(token ? { AUTH_TOKEN: token } : {}) } },
  ).status;
  if (status === 0) console.log(`✔ ${scenario} met its thresholds`);
  else if (status === BREACHED)
    console.log(
      `✖ ${scenario} breached a threshold\n  ➜ find the slow part; change the threshold in ${SCENARIOS}/${scenario}.js only when the target was wrong`,
    );
  else console.log(`✖ k6 stopped with exit code ${status}\n  ➜ check the script and that ${options.baseUrl} answers`);
  return status === 0 ? 0 : 1;
}
