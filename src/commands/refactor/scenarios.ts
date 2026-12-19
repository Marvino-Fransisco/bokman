import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { UsageError } from "../shared/context";
import { type Analysis, type Endpoint, pathTo } from "./analysis";
import { FOLDER, save, type Scope } from "./plan";

export type Scenario = {
  name: string;
  todo?: boolean;
  path: string;
  headers: Record<string, string>;
  body: unknown;
  status: number;
};
export type ScenarioFile = { method: string; route: string; scenarios: Scenario[] };

const NOT_FOUND = 404;
const canFail = ({ method, route }: Pick<Endpoint, "method" | "route">) => method !== "GET" || /[:{]/.test(route);
const keyOf = ({ method, route }: Pick<Endpoint, "method" | "route">) => `${method} ${route}`;
export const slugOf = ({ method, route }: Pick<Endpoint, "method" | "route">) =>
  `${method.toLowerCase()}${route.replace(/[^A-Za-z0-9]+/g, "-").replace(/-$/, "")}`;
const folderOf = (scope: Scope) => `${FOLDER}/scenarios/${scope.name}`;

export function endpointsOf(analysis: Analysis, scope: Scope): Endpoint[] {
  const files = new Set(analysis.uses.filter((use) => scope.tables.includes(use.table)).map((use) => use.file));
  for (const item of analysis.capabilities)
    if (scope.capabilities.includes(item.id)) [...item.files, ...item.users].forEach((file) => files.add(file));
  for (const table of analysis.tables) if (scope.tables.includes(table.id)) files.add(table.file);
  const seen = new Set<string>();
  return analysis.endpoints.filter((endpoint) => {
    const key = keyOf(endpoint);
    if (
      seen.has(key) ||
      key in scope.module.ignoredEndpoints ||
      !pathTo(analysis, endpoint.file, (file) => files.has(file))
    )
      return false;
    seen.add(key);
    return true;
  });
}

export function writeScenarios(root: string, scope: Scope, endpoints: Endpoint[]): number {
  let written = 0;
  for (const endpoint of endpoints) {
    const file = `${folderOf(scope)}/${slugOf(endpoint)}.json`;
    if (existsSync(path.join(root, file))) continue;
    const body = /^(POST|PUT|PATCH)$/.test(endpoint.method) ? {} : null;
    const scenario = (name: string, status: number): Scenario => ({
      name,
      todo: true,
      path: endpoint.route,
      headers: {},
      body,
      status,
    });
    const content: ScenarioFile = {
      method: endpoint.method,
      route: endpoint.route,
      scenarios: [scenario("success", 200), ...(canFail(endpoint) ? [scenario("failure", NOT_FOUND)] : [])],
    };
    save(root, file, `${JSON.stringify(content, null, 2)}\n`);
    written += 1;
  }
  return written;
}

export function storedScenarios(root: string, scope: Scope): Map<string, ScenarioFile> {
  const folder = path.join(root, folderOf(scope));
  const names = existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith(".json")) : [];
  return new Map(
    names.map((name) => [name.slice(0, -5), JSON.parse(readFileSync(path.join(folder, name), "utf8")) as ScenarioFile]),
  );
}

export function readScenarios(
  root: string,
  scope: Scope,
  endpoints: Endpoint[],
): { files: Map<string, ScenarioFile>; problems: string[] } {
  const files = new Map<string, ScenarioFile>();
  const problems: string[] = [];
  for (const endpoint of endpoints) {
    const slug = slugOf(endpoint);
    const name = `${folderOf(scope)}/${slug}.json`;
    if (!existsSync(path.join(root, name))) {
      problems.push(`${name} is missing; run bokman refactor scenarios ${scope.module.name}`);
      continue;
    }
    const content = JSON.parse(readFileSync(path.join(root, name), "utf8")) as ScenarioFile;
    files.set(slug, content);
    const { scenarios } = content;
    for (const item of scenarios) {
      if (item.todo) problems.push(`${name}: fill in '${item.name}' and remove todo`);
      else if (/[{}:]/.test(item.path.split("?")[0]!))
        problems.push(`${name}: '${item.name}' needs a real path instead of ${item.path}`);
    }
    if (new Set(scenarios.map((item) => item.name)).size !== scenarios.length)
      problems.push(`${name}: two scenarios have the same name`);
    if (!scenarios.some((item) => item.status >= 200 && item.status < 300))
      problems.push(`${name}: add a scenario that succeeds (2xx)`);
    if (canFail(endpoint) && !scenarios.some((item) => item.status >= 400 && item.status < 500))
      problems.push(`${name}: add a scenario that fails (4xx)`);
  }
  return { files, problems };
}

export function requireScenarios(root: string, scope: Scope, endpoints: Endpoint[]): Map<string, ScenarioFile> {
  const { files, problems } = readScenarios(root, scope, endpoints);
  if (problems.length > 0)
    throw new UsageError(`The scenarios are not complete:\n${problems.map((item) => `- ${item}`).join("\n")}`);
  return files;
}
