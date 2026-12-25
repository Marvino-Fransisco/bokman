import {
  callee,
  contractOf,
  nameOf,
  receiver,
  returned,
  isFunction,
  some,
  typeNames,
  unwrap,
  walk,
  type Node,
  rootName,
} from "../../linter/ast";
import { define, type Scope } from "../../linter/define";
import { cycleBetween } from "../../linter/graph";
import { secretIn } from "../../linter/secrets";
import { isOutbound, isPublicApi, isRegistration, isRepositoryContract, type Place } from "../../linter/place";

const SENSITIVE = /(password|secret|otp|email)|token$|^code$/i;
const PERSISTENCE = /^(drizzle-orm|pg|postgres|bun:sql|ioredis|redis)(\/|$)/;
const ENVIRONMENT_NAME = /^[A-Z][A-Z0-9]*(_+[A-Za-z0-9]+)+$/;
const HTTP = /^(elysia|express|fastify|hono)(\/|$)/;

function forbidden(from: Place, to: Place, technical: string[]): string | undefined {
  if (from.area === "modules" && to.area === "modules" && technical.includes(to.module)) {
    if (from.module === to.module) return undefined;
    if (!isPublicApi(to)) return "A technical module is used through its api/public";
    return technical.includes(from.module) || from.layer === "infrastructure"
      ? undefined
      : "Only an adapter in infrastructure calls a technical module";
  }
  const own = to.area === "modules" && to.module === from.module;
  const kernel = to.area === "shared-kernel";
  const openDto =
    to.area === "modules" &&
    to.layer === "application" &&
    to.folders.some((folder) => /^(dtos|enumerations|permissions)$/.test(folder));
  const open = isPublicApi(to) || openDto;
  if (from.area === "shared-kernel") return kernel ? undefined : "The shared kernel uses no module and no host";
  if (from.area !== "modules") return undefined;
  if (from.layer === "domain")
    return (own && to.layer === "domain") || (kernel && to.layer === "domain")
      ? undefined
      : "Domain uses only its own domain and the shared kernel domain";
  if (from.layer === "application")
    return (own && /^(domain|application)$/.test(to.layer)) || (kernel && to.layer !== "modules") || (!own && open)
      ? undefined
      : "Application uses its own domain and application, the shared kernel and the public API of other modules";
  if (from.layer === "infrastructure")
    return (to.area === "modules" && !own) || kernel || (own && to.layer !== "api")
      ? undefined
      : "Infrastructure uses its own domain and application, the shared kernel and the api/public of technical modules";
  if (isPublicApi(from))
    return kernel || (own && (isPublicApi(to) || (to.layer === "application" && !isOutbound(to))))
      ? undefined
      : "api/public uses only its own application and the shared kernel";
  if (from.layer === "api")
    return kernel || open || (own && to.layer === "api")
      ? undefined
      : "api/http and api/workers use only api/public, DTOs and the shared kernel";
  return undefined;
}

const isPromise = (fn: Node) => Boolean(fn?.async) || typeNames(fn?.returnType)[0] === "Promise";

function asyncNames(scope: Scope) {
  const inspect = (node: Node, name: string, fn: Node) => {
    if (name && isPromise(fn) && !/(Async|^main)$/.test(name))
      scope.report(node, `'${name}' returns a promise and does not end with Async.`);
  };
  return {
    FunctionDeclaration: (node: Node) => inspect(node, nameOf(node.id), node),
    MethodDefinition: (node: Node) => inspect(node, nameOf(node.key), node.value),
    TSMethodSignature: (node: Node) => inspect(node, nameOf(node.key), node),
    VariableDeclarator: (node: Node) => {
      if (isFunction(node.init)) inspect(node, nameOf(node.id), node.init);
    },
    ":function"(node: Node) {
      const result = returned(node);
      if (result?.type === "ObjectExpression")
        result.properties
          .filter((item: Node) => item.type === "Property" && isFunction(item.value))
          .forEach((item: Node) => inspect(item, nameOf(item.key), item.value));
    },
  };
}

export const generalRules = [
  define({
    id: "BKM008",
    title: "Configuration is read only in configurations, registrations and hosts",
    why: "Reading the environment all over the code hides keys and missing settings until runtime.",
    fix: "Parse the environment once in a configurations folder and pass typed options.",
    check(scope) {
      const { place } = scope;
      if (place.folder === "configurations" || isRegistration(place) || /^(hosts|root)$/.test(place.area)) return;
      return {
        MemberExpression: (node: Node) => {
          if (/^(process|Bun|import\.meta)\.env$/.test(scope.text(node)))
            scope.report(node, "The environment is read here.");
        },
      };
    },
  }),
  define({
    id: "BKM009",
    title: "Options are *Options types in a configurations folder",
    why: "Options sit with the area that uses them.",
    fix: "Name the type <Name>Options in configurations/<name>.options.ts.",
    check(scope) {
      const { place } = scope;
      const inside = place.folder === "configurations";
      if (inside && !/\.(options|schema)$/.test(place.base))
        scope.report(scope.program, `'${place.file}' is neither <name>.options.ts nor <entity>.schema.ts.`);
      if (!inside && /^(modules|hosts)$/.test(place.area))
        scope.declarations
          .filter(
            (item) =>
              /^(type|interface|class)$/.test(item.kind) &&
              /(Options|Settings|Config)$/.test(item.name) &&
              place.layer !== "domain",
          )
          .forEach((item) => scope.report(item.node, `'${item.name}' is outside a configurations folder.`));
    },
  }),
  define({
    id: "BKM077",
    title: "An options schema rejects a missing or wrong value",
    why: "A check that always passes lets the host start with an empty or wrong setting, and the error shows up later in a request or a job.",
    fix: "Use z.stringbool() for a flag, z.string().min(1) for a required text, z.string() instead of z.coerce.string(), and default or optional instead of catch.",
    check(scope) {
      if (scope.place.folder !== "configurations" || !/\.options$/.test(scope.place.base)) return;
      return {
        CallExpression(node: Node) {
          const called = scope.text(node.callee).replace(/\s/g, "");
          if (called === "z.coerce.boolean") scope.report(node, "z.coerce.boolean() reads the text 'false' as true.");
          if (called === "z.coerce.string")
            scope.report(node, "z.coerce.string() reads a missing value as 'undefined'.");
          if (callee(node) === "catch" && rootName(node.callee.object) === "z")
            scope.report(node, "catch() replaces a wrong value without an error.");
        },
        Property(node: Node) {
          if (node.value.type === "CallExpression" && scope.text(node.value.callee) === "z.string")
            scope.report(node, `'${nameOf(node.key)}' is required but accepts an empty text.`);
        },
      };
    },
  }),
  define({
    id: "BKM010",
    title: "No hard-coded secrets",
    why: "A secret in source code stays in git history forever.",
    fix: "Load it from the environment through typed options and rotate the exposed value.",
    check(scope) {
      const secret = /(password|passwd|secret|api_?key|access_?token|private_?key)$/i;
      const inspect = (node: Node, name: string, value: Node) => {
        const literal = unwrap(value);
        if (
          secret.test(name) &&
          literal?.type === "Literal" &&
          typeof literal.value === "string" &&
          literal.value.length > 3 &&
          !(scope.place.folder === "constants" && ENVIRONMENT_NAME.test(literal.value))
        )
          scope.report(node, `'${name}' has a literal value.`);
      };
      const scan = (node: Node, text: unknown) => {
        const found = typeof text === "string" ? secretIn(text) : undefined;
        if (found) scope.report(node, found);
      };
      return {
        VariableDeclarator: (node: Node) => inspect(node, nameOf(node.id), node.init),
        Property: (node: Node) => inspect(node, nameOf(node.key), node.value),
        PropertyDefinition: (node: Node) => inspect(node, nameOf(node.key), node.value),
        Literal: (node: Node) => scan(node, node.value),
        TemplateElement: (node: Node) => scan(node, node.value.raw),
      };
    },
  }),
  define({
    id: "BKM016",
    title: "No import aliases",
    why: "An alias hides which type is used.",
    fix: "Use the exported name; rename a clashing export instead of aliasing it.",
    check(scope) {
      return {
        ImportSpecifier: (node: Node) => {
          if (nameOf(node.imported) !== node.local.name && nameOf(node.imported) !== "default")
            scope.report(node, `'${nameOf(node.imported)}' is imported as '${node.local.name}'.`);
        },
      };
    },
  }),
  define({
    id: "BKM019",
    title: "Work is awaited, not blocked on",
    why: "A synchronous call blocks the event loop for every request.",
    fix: "Use the asynchronous version and await it.",
    check(scope) {
      return {
        CallExpression: (node: Node) => {
          if (
            /^(read|write|append|exists|mkdir|readdir|stat|exec|execFile|spawn|rm|unlink|copyFile|hash|verify|scrypt|pbkdf2).*Sync$/.test(
              callee(node),
            ) ||
            scope.text(node.callee) === "Atomics.wait"
          )
            scope.report(node, `${callee(node)} blocks the event loop.`);
        },
      };
    },
  }),
  define({
    id: "BKM020",
    title: "Promise-returning functions end with Async",
    why: "The suffix tells callers to await the call.",
    fix: "Rename the function to <name>Async with its callers and implementations.",
    check: asyncNames,
  }),
  define({
    id: "BKM021",
    title: "Async contract methods take an AbortSignal",
    why: "Callers must be able to cancel I/O.",
    fix: "Add signal?: AbortSignal to the contract and its implementations and pass it on.",
    check(scope) {
      if (!isOutbound(scope.place) && !isRepositoryContract(scope.place) && !isPublicApi(scope.place)) return;
      return {
        TSMethodSignature: (node: Node) => {
          if (isPromise(node) && !node.params.some((item: Node) => typeNames(item).includes("AbortSignal")))
            scope.report(node, `'${nameOf(node.key)}' cannot be cancelled.`, (fixer) =>
              node.params.length > 0
                ? fixer.insertTextAfter(node.params.at(-1), ", signal?: AbortSignal")
                : fixer.replaceText(
                    node,
                    scope.text(node).replace("()", () => "(signal?: AbortSignal)"),
                  ),
            );
        },
      };
    },
  }),
  define({
    id: "BKM027",
    title: "Layers depend only on what they may use",
    why: "Dependencies that point inward let a layer change without breaking the ones below it.",
    fix: "Add the operation to api/public, depend on a contract in contracts/outbound, or map domain types to DTOs.",
    check(scope) {
      for (const item of scope.imports) {
        const { place } = scope;
        if (item.target) {
          const reason = isRegistration(place) ? undefined : forbidden(place, item.target, scope.settings.technicalModules);
          if (reason) scope.report(item.node, `${reason}; '${item.source}' is not allowed.`);
          else if (cycleBetween(place, item.target, scope.files(), scope.settings))
            scope.report(item.node, `This folder and the folder of '${item.source}' depend on each other.`);
          continue;
        }
        const pure =
          /^(modules|shared-kernel)$/.test(place.area) && place.layer === "domain" && !item.source.startsWith("node:");
        const persistence =
          PERSISTENCE.test(item.source) &&
          place.area === "modules" &&
          /^(application|api)$/.test(place.layer) &&
          !scope.settings.technicalModules.includes(place.module);
        const http =
          HTTP.test(item.source) && place.area === "modules" && /^(application|infrastructure)$/.test(place.layer);
        const kernel =
          place.area === "shared-kernel" &&
          (PERSISTENCE.test(item.source) || (HTTP.test(item.source) && place.layer !== "modules"));
        if (pure || persistence || http || kernel)
          scope.report(item.node, `Package '${item.source}' is used in ${place.layer || place.area}.`);
      }
      if (scope.place.area !== "modules" || !/^(domain|application)$/.test(scope.place.layer)) return;
      return {
        CallExpression: (node: Node) => {
          if (scope.text(node.callee) === "fetch") scope.report(node, `An HTTP call is made in ${scope.place.layer}.`);
        },
      };
    },
  }),
  define({
    id: "BKM028",
    title: "Types live in the folder their kind belongs to",
    why: "A type is found from its kind.",
    fix: "Move it: constants to constants, enums to enumerations, controllers to api/http/controllers, and code to modules, shared-kernel or hosts. A platform folder becomes technical modules (connections and providers), the hosts (the HTTP pipeline) and shared-kernel/modules (what entry points share).",
    check(scope) {
      const { place } = scope;
      if (place.area === "other" && !/^(scripts|types)$/.test(place.areaName))
        return scope.report(
          scope.program,
          `'${place.areaName}' is not one of hosts, modules and shared-kernel.`,
        );
      if (
        place.area === "modules" &&
        !/^(domain|application|infrastructure|api)$/.test(place.layer) &&
        place.base !== `${place.module}.module-definition`
      )
        scope.report(scope.program, `'${place.path}' is outside domain, application, infrastructure and api.`);
      if (place.layer === "api" && place.area === "modules" && !/^(public|http|workers)$/.test(place.folders[0] ?? ""))
        scope.report(scope.program, "API holds only public, http and workers.");
      const controllers = place.layer === "api" && place.folders.join("/") === "http/controllers";
      if (controllers !== /\.controller$/.test(place.base))
        scope.report(
          scope.program,
          controllers
            ? "controllers holds only <name>.controller.ts."
            : "A controller is outside api/http/controllers.",
        );
      if (!/^(modules|shared-kernel)$/.test(place.area)) return;
      const technicalApi = scope.settings.technicalModules.includes(place.module) && isPublicApi(place);
      const contracts = new Set(
        scope.imports
          .filter((item) => item.target && (isOutbound(item.target) || isRepositoryContract(item.target)))
          .flatMap((item) => item.names),
      );
      for (const item of scope.declarations) {
        const contract = contractOf(item);
        if (
          place.area === "modules" &&
          place.layer !== "infrastructure" &&
          !technicalApi &&
          contract !== "Query" &&
          contracts.has(contract)
        )
          scope.report(
            item.node,
            `'${item.name}' implements the outbound contract '${contract}' outside infrastructure.`,
          );
        const enumeration =
          item.kind === "enum" ||
          (item.kind === "type" &&
            /^TSIndexedAccessType$/.test(item.value?.type) &&
            item.value.objectType.type === "TSTypeQuery");
        if (enumeration && place.folder !== "enumerations")
          scope.report(item.node, `Enum '${item.name}' is outside enumerations.`);
        if (
          item.kind === "const" &&
          /^[A-Z][A-Z0-9_]+$/.test(item.name) &&
          !/^(constants|enumerations|permissions|configurations|sql|scripts|errors)$/.test(place.folder)
        )
          scope.report(item.node, `Constant '${item.name}' is outside constants.`);
      }
    },
  }),
  define({
    id: "BKM052",
    title: "Tests mirror the code they test, one suite per file",
    why: "A test is found from its subject.",
    fix: "Use tests/<module>/{domain,application,infrastructure,api/public,api/http,api/workers,integration}/<subject>.test.ts, tests/hosts/<host> or tests/shared-kernel/<layer>.",
    tests: true,
    check(scope) {
      if (!/\.(test|spec)$/.test(scope.place.base)) return;
      const allowed =
        /^tests\/(hosts\/[^/]+|shared-kernel\/(domain|application|modules|integration)|e2e|[^/]+\/(domain|application|infrastructure|api\/(public|http|workers)|integration))\/[^/]+$/;
      if (!allowed.test(scope.place.path))
        scope.report(scope.program, `'${scope.place.path}' does not mirror the code.`);
      const suites = scope.program.body.filter(
        (node: Node) => node.type === "ExpressionStatement" && callee(node.expression) === "describe",
      );
      suites.slice(1).forEach((node: Node) => scope.report(node, "A second suite is in the same file."));
    },
  }),
  define({
    id: "BKM057",
    title: "Log messages carry no passwords, tokens, secrets, codes or emails",
    why: "Logs are copied to places many people can read.",
    fix: "Log an identifier instead of the value.",
    check(scope) {
      return {
        CallExpression(node: Node) {
          const logs =
            /^(console|logger|log)$/.test(receiver(node)) &&
            /^(log|info|warn|error|debug|trace|fatal)$/.test(callee(node));
          const context =
            callee(node) === "with" &&
            some(node.callee, (item) => item.type === "NewExpression" && nameOf(item.callee) === "ErrorException");
          if (!logs && !context) return;
          node.arguments.forEach((argument: Node) =>
            walk(argument, (item) => {
              const name =
                item.type === "Property"
                  ? nameOf(item.key)
                  : item.type === "MemberExpression"
                    ? nameOf(item.property)
                    : item.type === "Identifier" &&
                        item.parent?.type !== "Property" &&
                        item.parent?.type !== "MemberExpression"
                      ? item.name
                      : "";
              if (SENSITIVE.test(name)) scope.report(item, `'${name}' is written to the logs.`);
            }),
          );
        },
      };
    },
  }),
  define({
    id: "BKM067",
    title: "Source files contain no comments",
    why: "Names and small functions explain intent without drifting from the code.",
    fix: "Remove the comment; use a descriptive name or extract a function.",
    check(scope) {
      scope.comments
        .filter((comment) => comment.type !== "Shebang" && !/^\/\s*<reference/.test(comment.value))
        .forEach((comment) => scope.report(comment, "A comment is written here."));
    },
  }),
  define({
    id: "BKM069",
    title: "The current time comes from Clock",
    why: "Code that reads the system clock cannot be tested at the moment that matters.",
    fix: "Inject Clock from the shared kernel and call now().",
    check(scope) {
      if (/(^|-)clock$/.test(scope.place.base)) return;
      return {
        NewExpression: (node: Node) => {
          if (nameOf(node.callee) === "Date" && node.arguments.length === 0)
            scope.report(node, "new Date() reads the system clock.");
        },
        CallExpression: (node: Node) => {
          if (scope.text(node.callee) === "Date.now") scope.report(node, "Date.now() reads the system clock.");
        },
      };
    },
  }),
];
