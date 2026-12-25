import { camel, pascal } from "../../linter/place";
import type { Draft } from "./draft";
import { databaseKit, type Names } from "./names";
import {
  addArgument,
  addDependency,
  addImport,
  addInterfaceMember,
  addReturnedProperty,
  appendToReturned,
  enclosing,
  find,
  functionNamed,
  hasMember,
  initializedBy,
  insertBeforeStatement,
  isCallTo,
  parameters,
  parse,
  relativeImport,
  returned,
} from "./source";
import { UsageError } from "../shared/context";

export type Dependency =
  | { kind: "clock" }
  | { kind: "repository"; type: string; contract: string; adapter: string }
  | { kind: "query"; factory: string; type: string; imports: [string, string][]; adapter: string };
export type Operation = {
  name: string;
  handler: string;
  request: [string, string];
  response?: [string, string];
  dependencies: Dependency[];
};

const CLOCK = "@/shared-kernel/application/contracts/outbound/clock";
const importPath = (from: string, to: string) => (to.startsWith("@/") ? to : relativeImport(from, to));

export function contractOf(draft: Draft, x: Names, chosen?: string): { name: string; file: string } {
  const found = draft
    .files(`${x.base}/api/public`)
    .flatMap((file) =>
      [...draft.read(file).matchAll(/export interface (\w+)/g)].map((match) => ({ name: match[1]!, file })),
    );
  const wanted = chosen && pascal(chosen);
  const match = wanted
    ? found.find((item) => item.name === wanted)
    : found.length === 1
      ? found[0]
      : found.find((item) => item.name === `${x.M}Module`);
  if (match) return match;
  if (found.length === 0)
    throw new UsageError(`${draft.at(x.base)}/api/public declares no interface; nothing was changed`);
  throw new UsageError(`Choose the public interface with --contract: ${found.map((item) => item.name).join(", ")}`);
}

function dependencyOf(draft: Draft, file: string, compose: string, dependency: Dependency): string {
  const known = () => parameters(draft.read(file), compose);
  const inject = (name: string, type: string, imports: [string, string][]) => {
    const existing = known().find((item) => item.type === type);
    if (existing) return existing.name;
    const added = addDependency(draft.read(file), compose, name, type)!;
    draft.set(
      file,
      imports.reduce((text, [item, from]) => addImport(text, item, importPath(file, from), true), added.text),
    );
    draft.next.push(`pass ${name}: ${type} to ${compose} in the hosts and tests`);
    return added.access;
  };
  if (dependency.kind === "clock") return inject("clock", "Clock", [["Clock", CLOCK]]);
  const db = known().find((item) => item.type === "Database");
  const factory = dependency.kind === "query" ? dependency.factory : `create${dependency.type}`;
  const scope = functionNamed(parse(draft.read(file)), compose);
  const variable = scope && initializedBy(scope, (name) => name === factory);
  if (variable) return variable;
  if (db && draft.exists(dependency.adapter)) {
    draft.set(file, addImport(draft.read(file), factory, importPath(file, dependency.adapter), false));
    return `${factory}(${db.name})`;
  }
  if (dependency.kind === "repository")
    return inject(camel(dependency.type), dependency.type, [[dependency.type, dependency.contract]]);
  return inject(camel(dependency.factory.replace(/^create/, "")), dependency.type, dependency.imports);
}

export function wireOperation(draft: Draft, x: Names, operation: Operation, chosen?: string): void {
  const contract = contractOf(draft, x, chosen);
  const method = `${operation.name}Async`;
  const facade = `${x.base}/api/public/${x.module}.module.ts`;
  const create = `create${x.M}Module`;
  const factory = `create${pascal(operation.name)}Handler`;
  const composition = draft
    .files(x.base)
    .find((file) => file !== facade && find(parse(draft.read(file)), isCallTo(create)));
  const compose = composition && enclosing(find(parse(draft.read(composition)), isCallTo(create))!)?.name;
  if (hasMember(draft.read(contract.file), method))
    throw new UsageError(`${contract.name} already has ${method}; nothing was changed`);

  const [request, requestFile] = operation.request;
  draft.change(
    contract.file,
    (text) => {
      const types = [operation.request, ...(operation.response ? [operation.response] : [])];
      const imported = types.reduce(
        (result, [name, file]) => addImport(result, name, importPath(contract.file, file), true),
        text,
      );
      return addInterfaceMember(
        imported,
        contract.name,
        `${method}(request: ${request}, signal?: AbortSignal): Promise<${operation.response?.[0] ?? "void"}>;`,
      );
    },
    `add ${method} to ${contract.name} (${requestFile})`,
  );

  if (!draft.exists(facade) || !composition || !compose) {
    draft.next.push(
      `hand ${method} to ${factory} in ${draft.at(facade)} and compose it: the facade or its composition was not found`,
    );
    return;
  }
  const added = addDependency(draft.read(facade), create, operation.name, `ReturnType<typeof ${factory}>`);
  const exposed =
    added &&
    addReturnedProperty(
      added.text,
      create,
      `${method}: (request, signal) => ${added.access}.handleAsync(request, signal)`,
    );
  if (!added || !exposed) {
    draft.next.push(`hand ${method} to ${factory} in ${draft.at(facade)} and compose it: the facade has its own shape`);
    return;
  }
  draft.set(facade, addImport(exposed, factory, importPath(facade, operation.handler), true));
  const dependencies = operation.dependencies.map((item) => dependencyOf(draft, composition, compose, item));
  const composed = addArgument(draft.read(composition), create, `${factory}(${dependencies.join(", ")})`, {
    style: added.style,
    name: operation.name,
  });
  draft.set(composition, addImport(composed, factory, importPath(composition, operation.handler), false));
}

function provide(draft: Draft, x: Names, file: string, callee: string): string | undefined {
  const text = draft.read(file);
  const call = find(parse(text), isCallTo(callee))!;
  const compose = `compose${x.M}Module`;
  const known = initializedBy(parse(text), (name) => name === compose);
  if (known) return known;
  const composition = draft.files(x.base).find((item) => functionNamed(parse(draft.read(item)), compose));
  const kit = databaseKit(draft);
  if (!composition) return undefined;
  const statements: string[] = [];
  const imports: [string, string][] = [[compose, `@/${composition.replace(/\.ts$/, "")}`]];
  const values: string[] = [];
  for (const { type } of parameters(draft.read(composition), compose)) {
    if (type === "Clock" && draft.exists("shared-kernel/modules/time/system-clock.ts")) {
      const clock = initializedBy(parse(text), (name) => name === "createSystemClock");
      values.push(clock ?? "createSystemClock()");
      if (!clock) imports.push(["createSystemClock", "@/shared-kernel/modules/time/system-clock"]);
    } else if (type === "Database" && kit) {
      const db = initializedBy(parse(text), (name) => /Connection(Async)?$/.test(name));
      const open = /export (?:async )?function (create\w*Connection(?:Async)?)\(([^)]*)\)/.exec(
        draft.read(`${kit.database.slice(2)}.ts`),
      );
      if (!db && (!open || !/DatabaseOptions/.test(open[2]!))) return undefined;
      if (!db) {
        statements.push(
          `const db = ${open![0]!.includes("async") ? "await " : ""}${open![1]}(readDatabaseOptions(process.env));`,
        );
        imports.push(
          [open![1]!, kit.database],
          ["readDatabaseOptions", "@/modules/persistence/infrastructure/postgresql/configurations/database.options"],
        );
      }
      values.push(db ?? "db");
    } else return undefined;
  }
  statements.push(`const ${x.m} = ${compose}(${values.join(", ")});`);
  const inserted = insertBeforeStatement(text, call, statements.join("\n"));
  draft.set(
    file,
    imports.reduce((result, [name, from]) => addImport(result, name, from, false), inserted),
  );
  return x.m;
}

export function wireController(
  draft: Draft,
  x: Names,
  controller: string,
  contract: { name: string; file: string },
): void {
  const factory = `create${pascal(controller)}Controller`;
  const file = `${x.base}/api/http/controllers/${controller}.controller.ts`;
  const manual = `register ${factory}(${x.m}, access) in the API host`;
  const hosts = draft.files("hosts").filter((item) => item.endsWith(".ts"));
  if (hosts.some((item) => find(parse(draft.read(item)), isCallTo(factory)))) return;
  const typedRouter = (item: string) =>
    [...draft.read(item).matchAll(/function (\w+)\(/g)]
      .map((match) => match[1]!)
      .find((name) => parameters(draft.read(item), name).some((parameter) => parameter.type === "AccessPlugin"));
  const host =
    hosts.find(typedRouter) ?? hosts.find((item) => find(parse(draft.read(item)), isCallTo("createAccessPlugin")));
  if (!host) {
    draft.next.push(manual);
    return;
  }
  let text = draft.read(host);
  const call = find(parse(text), isCallTo("createAccessPlugin"));
  const router = call ? enclosing(call)?.name : typedRouter(host);
  if (!router) {
    draft.next.push(manual);
    return;
  }
  text = text.replace(/\b_access: AccessPlugin/, "access: AccessPlugin");
  const access = call ? initializedBy(parse(text), (name) => name === "createAccessPlugin") : "access";
  const known = parameters(text, router).find((item) => item.type === contract.name);
  const added = known
    ? { text, access: known.name, style: "positional" as const }
    : addDependency(text, router, x.m, contract.name);
  if (!access || !added) {
    draft.next.push(manual);
    return;
  }
  const registered = addRoute(added.text, router, `.use(${factory}(${added.access}, ${access}))`);
  if (!registered) {
    draft.next.push(manual);
    return;
  }
  const typedText = known
    ? registered
    : addImport(registered, contract.name, `@/${contract.file.replace(/\.ts$/, "")}`, true);
  draft.set(host, addImport(typedText, factory, `@/${file.replace(/\.ts$/, "")}`, false));
  if (known) return;
  for (const caller of [...draft.files("hosts"), ...draft.files("tests")].filter((item) =>
    find(parse(draft.read(item)), isCallTo(router)),
  )) {
    const value = caller.startsWith("hosts/") ? provide(draft, x, caller, router) : undefined;
    if (value) draft.set(caller, addArgument(draft.read(caller), router, value, { style: added.style, name: x.m }));
    else draft.next.push(`pass ${x.m} to ${router} in ${caller}`);
  }
}

function addRoute(text: string, router: string, use: string): string | undefined {
  const source = parse(text);
  const declared = functionNamed(source, router);
  const module = /create\w+Controller\((\w+),/.exec(use)?.[1];
  if (!declared || !returned(declared)) return undefined;
  const sibling = [...text.matchAll(/\.use\(create\w+Controller\((\w+), \w+\)\)/g)]
    .filter((match) => match[1] === module)
    .at(-1);
  if (sibling)
    return text.slice(0, sibling.index + sibling[0].length) + use + text.slice(sibling.index + sibling[0].length);
  return appendToReturned(text, router, use);
}
