import { callee, isFunction, nameOf, returned, unwrap, walk, type Node } from "../../linter/ast";
import { define } from "../../linter/define";
import { apiPath, isPublicApi, kebab } from "../../linter/place";

const ROUTE = /^(get|post|put|patch|delete)$/;
const RESPONSE_HELPER = /^(apiResponses|fileResponses|rawResponses)$/;
const isController = (base: string) => /\.controller$/.test(base);
const isRoute = (node: Node) =>
  node.callee.type === "MemberExpression" && ROUTE.test(callee(node)) && typeof node.arguments[0]?.value === "string";
const property = (node: Node, name: string) =>
  node?.type === "ObjectExpression" ? node.properties.find((item: Node) => nameOf(item.key) === name) : undefined;

export const apiRules = [
  define({
    id: "BKM013",
    title: "Controllers are served at /<module>/<controller>",
    why: "Every URL starts with the module and then names the controller, so a URL says who owns it and two modules never claim the same path. A controller named after its module is served at /<module>, and a controller name that starts with its module drops that part (firewall-bans in firewall is /firewall/bans). Another prefix duplicates or breaks that.",
    fix: 'Use new Elysia({ prefix: "/<module>/<controller-name>" }), without repeating the module in the controller part, and mount the controller in the host without a prefix of its own. bokman fix writes the prefix.',
    check(scope) {
      if (!isController(scope.place.base)) return;
      const name = scope.place.base.replace(/\.controller$/, "");
      const expected = scope.place.area === "modules" ? apiPath(scope.place.module, name) : `/${kebab(name)}`;
      return {
        "NewExpression[callee.name='Elysia']"(node: Node) {
          const prefix = property(node.arguments[0], "prefix")?.value?.value;
          const value = property(node.arguments[0], "prefix")?.value;
          if (prefix !== expected)
            scope.report(
              node,
              `Prefix '${prefix ?? ""}' should be '${expected}'.`,
              value?.type === "Literal" ? (fixer) => fixer.replaceText(value, JSON.stringify(expected)) : undefined,
            );
        },
      };
    },
  }),
  define({
    id: "BKM014",
    title: "Action routes do not start with a literal",
    why: "A literal first segment is a separate resource hidden inside an action.",
    fix: "Leave the route empty or start it with a parameter, and move the resource to its own controller.",
    check(scope) {
      if (!isController(scope.place.base)) return;
      return {
        CallExpression(node: Node) {
          if (isRoute(node) && !/^\/?(:.*)?$/.test(node.arguments[0].value))
            scope.report(node.arguments[0], `Route '${node.arguments[0].value}' starts with a literal.`);
        },
      };
    },
  }),
  define({
    id: "BKM015",
    title: "No request or response DTOs in API",
    why: "Request and response DTOs are Application contracts shared by every entry point.",
    fix: "Move the DTO to application/<aggregate>/dtos/request or response.",
    check(scope) {
      const { place } = scope;
      if (
        place.layer === "api" &&
        (place.folders.some((folder) => /^(dtos|requests?|responses?)$/.test(folder)) ||
          /\.(request|response)$/.test(place.base))
      )
        scope.report(scope.program, `DTO '${place.file}' is in API.`);
    },
  }),
  define({
    id: "BKM051",
    title: "Controllers receive their dependencies through their factory",
    why: "The factory parameters show in one place what a controller depends on.",
    fix: "Add the module interface to create<Name>Controller and remove the context dependency.",
    check(scope) {
      if (!isController(scope.place.base)) return;
      return {
        CallExpression(node: Node) {
          if (/^(decorate|state|derive|resolve)$/.test(callee(node)) && node.callee.type === "MemberExpression")
            scope.report(node, `A dependency is added with ${callee(node)}.`);
        },
      };
    },
  }),
  define({
    id: "BKM053",
    title: "Controller actions answer through one response helper",
    why: "A client parses every JSON reply the same way, and a file or a reply a third party dictates is named as the exception it is.",
    fix: "Return apiResponses.of(value) or apiResponses.empty(); fileResponses.download(file) or fileResponses.inline(file) for a file; rawResponses.empty(), text or json only when a third party dictates the reply, such as a webhook, and name that party as the value of raw in the route options. Use one helper per action and throw an ErrorException for failures.",
    check(scope) {
      if (!isController(scope.place.base)) return;
      return {
        CallExpression(node: Node) {
          const action = node.arguments[1];
          if (!isRoute(node) || !isFunction(action)) return;
          const helpers = new Set<string>();
          const inspect = (value: Node) => {
            const call = unwrap(value);
            const helper = call?.type === "CallExpression" ? nameOf(call.callee.object) : "";
            if (!RESPONSE_HELPER.test(helper))
              return scope.report(value ?? action, "An action replies without a response helper.");
            helpers.add(helper);
            if (helpers.size > 1) scope.report(value, `An action mixes ${[...helpers].join(" and ")}.`);
          };
          const mark = property(node.arguments[2], "raw");
          const markRaw = () => {
            if (helpers.has("rawResponses") && !mark)
              scope.report(node.arguments[0], "A raw reply is not declared with raw in the route options.");
            if (mark && helpers.size > 0 && !helpers.has("rawResponses"))
              scope.report(mark, "The route declares raw, but its action does not reply with rawResponses.");
          };
          if (action.body.type !== "BlockStatement") {
            inspect(action.body);
            return markRaw();
          }
          if (!returned(action)) inspect(undefined);
          walk(action.body, (item) => {
            if (item !== action.body && isFunction(item)) return false;
            if (item.type === "ReturnStatement") inspect(item.argument);
            return;
          });
          markRaw();
        },
      };
    },
  }),
  define({
    id: "BKM054",
    title: "Access is decided by permissions, never by role names",
    why: "Code that names a role breaks when roles are renamed or split.",
    fix: "Declare a permission in application/<aggregate>/permissions and check that.",
    check(scope) {
      if (!/^(modules|platform)$/.test(scope.place.area)) return;
      const role = (node: Node) => /^(role|roles|roleName)$/i.test(nameOf(unwrap(node)));
      return {
        BinaryExpression(node: Node) {
          if (
            /^[!=]==?$/.test(node.operator) &&
            [
              [node.left, node.right],
              [node.right, node.left],
            ].some(([side, other]) => role(side) && typeof other.value === "string")
          )
            scope.report(node, "Access is compared with a role name.");
        },
        CallExpression(node: Node) {
          if (
            /^(isInRole|hasRole|requireRole)$/.test(callee(node)) ||
            (callee(node) === "includes" && role(node.callee.object))
          )
            scope.report(node, "Access is checked with a role.");
        },
      };
    },
  }),
  define({
    id: "BKM064",
    title: "Every endpoint declares who may call it",
    why: "A forgotten permission looks the same as an endpoint open to every signed-in user.",
    fix: "Add access: hasPermission(X), authenticated or allowAnonymous to the route options or the controller guard.",
    check(scope) {
      if (!isController(scope.place.base)) return;
      let guarded = false;
      walk(scope.program, (node) => {
        if (node.type === "CallExpression" && callee(node) === "guard" && property(node.arguments[0], "access"))
          guarded = true;
      });
      return {
        CallExpression(node: Node) {
          if (isRoute(node) && !guarded && !property(node.arguments[2], "access"))
            scope.report(node.arguments[0], `Route '${node.arguments[0].value}' declares no access.`);
        },
      };
    },
  }),
  define({
    id: "BKM025",
    title: "Handlers and adapters stay inside their module",
    why: "Other code uses the public API of a module, not its implementation.",
    fix: "Expose the operation through api/public.",
    check(scope) {
      scope.imports
        .filter(
          (item) =>
            item.target?.area === "modules" &&
            (item.reexport ? !isPublicApi(item.target) : scope.place.module !== item.target.module) &&
            (/^(commands|queries)$/.test(item.target.folder) || item.target.layer === "infrastructure") &&
            scope.place.area !== "hosts",
        )
        .forEach((item) =>
          scope.report(item.node, `Implementation '${item.target!.path.replace(/\.ts$/, "")}' leaves its module.`),
        );
    },
  }),
  define({
    id: "BKM026",
    title: "Entities and database contexts stay inside their module",
    why: "Module state stays inside the module.",
    fix: "Return a Response DTO through api/public.",
    check(scope) {
      scope.imports
        .filter(
          (item) =>
            item.target?.area === "modules" &&
            item.target.layer === "domain" &&
            /\.entity$/.test(item.target.base) &&
            (item.reexport || item.target.module !== scope.place.module),
        )
        .forEach((item) => scope.report(item.node, `Entity '${item.target!.base}' leaves its module.`));
    },
  }),
  define({
    id: "BKM046",
    title: "Only workers switch the current user",
    why: "Code that calls runAs can act as any user.",
    fix: "Read the user through CurrentUser, or do the work in a message or job.",
    check(scope) {
      if ((scope.place.layer === "api" && scope.place.folders[0] === "workers") || scope.place.area === "platform")
        return;
      return {
        CallExpression: (node: Node) => {
          if (callee(node) === "runAs") scope.report(node, "runAs is called outside a worker.");
        },
      };
    },
  }),
  define({
    id: "BKM047",
    title: "Background work is a worker in api/workers of its module",
    why: "A worker is an entry point like a controller and only calls the public API of its module.",
    fix: "Move it to api/workers/<name>.worker.ts and call the module through api/public.",
    check(scope) {
      const { place } = scope;
      const inside = place.area === "platform" || (place.layer === "api" && place.folders[0] === "workers");
      if (
        place.layer === "api" &&
        place.folders.length === 1 &&
        place.folders[0] === "workers" &&
        !/\.(worker|worker-group)$/.test(place.base)
      )
        scope.report(scope.program, `'${place.file}' is not named <name>.worker.ts.`);
      if (inside) return;
      scope.declarations
        .filter((item) => item.kind !== "type" && /Worker$/.test(item.name))
        .forEach((item) => scope.report(item.node, `Worker '${item.name}' is outside api/workers.`));
      return {
        CallExpression: (node: Node) => {
          if (callee(node) === "setInterval") scope.report(node, "A timer loop runs outside a worker.");
        },
      };
    },
  }),
];
