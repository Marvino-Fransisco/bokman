import {
  annotation,
  callee,
  contractOf,
  isFunction,
  members,
  nameOf,
  receiver,
  returned,
  some,
  typeNames,
  walk,
  type Node,
} from "../../linter/ast";
import { define, type Scope } from "../../linter/define";
import {
  camel,
  dtoKind,
  isAdapterPlace,
  isEntity,
  isHandlerPlace,
  isHttpKit,
  isOutbound,
  isPublicApi,
  isRepositoryContract,
  pascal,
  type Place,
} from "../../linter/place";

const dtoDeclarations = (scope: Scope) =>
  scope.declarations.filter(
    (item) =>
      !(
        item.kind === "const" &&
        (item.name === `${camel(scope.place.base)}Schema` || (!item.exported && wireBoundary(scope.place)))
      ),
  );
const wireBoundary = (place: Place) =>
  /^(.*\/infrastructure\/.*\/v\d+)\/dtos\/(request|response)\//.exec(place.path)?.[1];
const isFactory = (name: string) => /^create[A-Z]/.test(name);
const entries = (scope: Scope) =>
  scope.declarations.filter((item) => item.kind === "class" || (item.kind === "function" && isFactory(item.name)));

export const applicationRules = [
  define({
    id: "BKM001",
    title: "Handlers expose handleAsync",
    why: "A handler in commands or queries is called through handleAsync; without it the file is not a handler or is not callable.",
    fix: "Return { handleAsync } from create<Name>Handler, or move the file out of commands or queries.",
    check(scope) {
      if (!isHandlerPlace(scope.place)) return;
      if (!/\.handler$/.test(scope.place.base))
        scope.report(scope.program, `'${scope.place.file}' is not named <name>.handler.ts.`);
      const found = entries(scope).some((item) => members(item).some((member) => member.name === "handleAsync"));
      if (!found) scope.report(scope.program, "No handler with handleAsync is declared here.");
    },
  }),
  define({
    id: "BKM005",
    title: "One type per DTO file",
    why: "A DTO file holds one contract so it is easy to find, review and change.",
    fix: "Move each extra type to its own file named after it. A provider wire type in infrastructure/<provider>/v<N>/dtos may keep helper schemas that are not exported.",
    check(scope) {
      if (dtoKind(scope.place))
        dtoDeclarations(scope)
          .slice(1)
          .forEach((item) => scope.report(item.node, `'${item.name}' is an extra declaration in a DTO file.`));
    },
  }),
  define({
    id: "BKM006",
    title: "DTO type name matches the file name",
    why: "The file name is how a DTO is found.",
    fix: "Rename the file to <kebab-name>.<kind>.ts or rename the type.",
    check(scope) {
      const first = dtoDeclarations(scope)[0];
      const expected = pascal(scope.place.base);
      if (dtoKind(scope.place) && first && first.name !== expected)
        scope.report(first.node, `'${first.name}' should be '${expected}' in '${scope.place.file}'.`);
    },
  }),
  define({
    id: "BKM007",
    title: "DTOs have no nested types",
    why: "A nested type hides a contract inside another contract.",
    fix: "Move the nested object type to its own file and reference it.",
    check(scope) {
      if (!dtoKind(scope.place)) return;
      return {
        "TSPropertySignature TSTypeLiteral": (node: Node) =>
          scope.report(node, "An object type is nested inside a DTO."),
      };
    },
  }),
  define({
    id: "BKM017",
    title: "Application folders follow the standard layout",
    why: "A fixed layout keeps logic in handlers and the domain, and gives Application the same aggregate folders as Domain.",
    fix: "Use application/<aggregate or common>/{commands,queries,constants,contracts/{inbound,outbound},dtos/{message,params,query,request,response,result},enumerations,mappers,permissions}.",
    check(scope) {
      const { place } = scope;
      if (place.area !== "modules" || place.layer !== "application") return;
      const [aggregate, ...rest] = place.folders;
      const inner = rest.join("/");
      const allowed =
        /^(commands|queries|constants|contracts\/(inbound|outbound)|dtos\/(message|params|query|request|response|result)|enumerations|mappers|permissions)$/;
      if (!aggregate || !(allowed.test(inner) || (aggregate === "common" && inner === "errors"))) {
        scope.report(scope.program, `'${place.path}' is outside the standard application folders.`);
      } else if (
        aggregate !== "common" &&
        !scope
          .files()
          .some(
            (file) =>
              file.place.module === place.module &&
              file.place.layer === "domain" &&
              file.place.folders[0] === aggregate,
          )
      ) {
        scope.report(scope.program, `'${aggregate}' is not an aggregate folder of the domain.`);
      }
    },
  }),
  define({
    id: "BKM018",
    title: "A handler file holds one handler",
    why: "One file, one use case: the handler is easy to find and test.",
    fix: "Move other declarations to their own files and split a second handler.",
    check(scope) {
      if (!isHandlerPlace(scope.place)) return;
      const main = scope.declarations.find((item) => entries(scope).includes(item));
      scope.declarations
        .filter((item) => item !== main && item.kind !== "function")
        .forEach((item) => scope.report(item.node, `'${item.name}' does not belong in a handler file.`));
      entries(scope)
        .slice(1)
        .forEach((item) => scope.report(item.node, `'${item.name}' is a second handler.`));
    },
  }),
  define({
    id: "BKM024",
    title: "No string literals as arguments in API and Application",
    why: "Literals passed around drift apart and hide their meaning.",
    fix: "Move the literal to a constant in a constants folder and pass the constant. Files in constants, errors and configurations folders are not checked.",
    check(scope) {
      const entry = scope.place.area === "modules" && /^(api|application)$/.test(scope.place.layer);
      const kit = isHttpKit(scope.place);
      if ((!entry && !kit) || /^(errors|configurations|constants)$/.test(scope.place.folder)) return;
      const inspect = (node: Node) => {
        if (/^(console|logger|log|t)$/.test(receiver(node))) return;
        if (/\.controller$/.test(scope.place.base) && /^(get|post|put|patch|delete|group)$/.test(callee(node))) return;
        for (const argument of node.arguments) {
          if (
            (argument.type === "Literal" && typeof argument.value === "string" && argument.value.trim() !== "") ||
            (argument.type === "TemplateLiteral" && argument.expressions.length === 0)
          )
            scope.report(argument, `String literal ${scope.text(argument)} is passed as an argument.`);
        }
      };
      return { CallExpression: inspect, NewExpression: inspect };
    },
  }),
  define({
    id: "BKM029",
    title: "DTOs are used only on their own hop",
    why: "Each DTO kind belongs to one hop, so a change on one side never leaks to the other.",
    fix: "Map between kinds in a mapper and use each kind only on its hop.",
    check(scope) {
      const { place } = scope;
      if (place.area !== "modules" || /\.(registration|module-definition)$/.test(place.base)) return;
      const core = place.layer === "application" && /^(commands|queries|mappers)$/.test(place.folder);
      const own = dtoKind(place);
      const allowed: Record<string, boolean> = {
        request: core || place.layer === "api",
        response: core || place.layer === "api",
        query: core || (place.layer === "infrastructure" && place.folder === "queries"),
        result: core || (place.layer === "infrastructure" && place.folder === "queries"),
        params:
          core ||
          isOutbound(place) ||
          isRepositoryContract(place) ||
          (place.layer === "infrastructure" && place.folder !== "queries"),
        message: core || isPublicApi(place),
      };
      for (const item of scope.imports) {
        if (!item.target || item.target.layer !== "application") continue;
        const kind = dtoKind(item.target);
        if (kind && kind !== own && allowed[kind] === false)
          scope.report(item.node, `A ${kind} DTO is used in '${place.path}'.`);
      }
      const wire = wireBoundary(place);
      for (const item of scope.imports) {
        if (!item.target) continue;
        const boundary = wireBoundary(item.target);
        if (boundary && !place.path.startsWith(`${boundary}/`))
          scope.report(item.node, `The provider contract '${item.target.base}' is used outside '${boundary}'.`);
        if (
          wire &&
          ((dtoKind(item.target) && !boundary) || isEntity(item.target) || item.target.folder === "value-objects")
        )
          scope.report(item.node, `A provider contract uses '${item.target.base}'.`);
      }
    },
  }),
  define({
    id: "BKM031",
    title: "Outbound contracts that use domain entities are repositories",
    why: "A contract that hands out entities under another name hides a second data access path.",
    fix: "Name it <Root>Repository next to its root, or move the read to a Query.",
    check(scope) {
      if (!isOutbound(scope.place)) return;
      const names = new Set(
        scope.imports.filter((item) => item.target && isEntity(item.target)).flatMap((item) => item.names),
      );
      scope.declarations
        .filter(
          (item) =>
            item.kind === "interface" &&
            !item.name.endsWith("Repository") &&
            typeNames(item.node).some((name) => names.has(name)),
        )
        .forEach((item) => scope.report(item.node, `'${item.name}' uses domain entities.`));
    },
  }),
  define({
    id: "BKM044",
    title: "Mappers are pure to<Target> functions in a mappers folder",
    why: "Mappers only transform data; they do no I/O and make no decisions.",
    fix: "Export synchronous to<Target> functions from application/<aggregate>/mappers/<name>.mapper.ts and load data in the handler.",
    check(scope) {
      const { place } = scope;
      const named = /\.mapper$/.test(place.base);
      const inside = place.layer === "application" && place.folder === "mappers";
      if (
        place.area !== "modules" ||
        (!named && !inside) ||
        (place.layer === "infrastructure" && place.folder === "mappers")
      )
        return;
      if (!inside) scope.report(scope.program, `Mapper '${place.file}' is outside application mappers.`);
      if (!named) scope.report(scope.program, `'${place.file}' is not named <name>.mapper.ts.`);
      for (const item of scope.declarations) {
        if (item.kind !== "function" || !/^to[A-Z]/.test(item.name))
          scope.report(item.node, `'${item.name}' is not a to<Target> function.`);
        else if (item.value.async) scope.report(item.node, `Mapper '${item.name}' is asynchronous.`);
      }
      scope.imports
        .filter((item) => item.target && (isOutbound(item.target) || isRepositoryContract(item.target)))
        .forEach((item) => scope.report(item.node, "A mapper uses an outbound contract."));
    },
  }),
  define({
    id: "BKM045",
    title: "Handlers do not return domain entities or query results",
    why: "Returning internal types couples callers to the database shape.",
    fix: "Map to a Response in a mapper and return that.",
    check(scope) {
      if (!isHandlerPlace(scope.place)) return;
      const internal = new Set(
        scope.imports
          .filter(
            (item) => item.target && (isEntity(item.target) || /^(result|query|params)$/.test(dtoKind(item.target))),
          )
          .flatMap((item) => item.names),
      );
      for (const item of entries(scope)) {
        for (const member of members(item).filter((candidate) => candidate.name === "handleAsync")) {
          const type = annotation(member.fn) ?? annotation(item.value);
          if (!type) scope.report(member.node, "handleAsync has no declared return type.");
          else
            typeNames(type)
              .filter((name) => internal.has(name))
              .forEach((name) => scope.report(member.node, `handleAsync returns '${name}'.`));
        }
      }
    },
  }),
  define({
    id: "BKM056",
    title: "Adapters, handlers and workers declare no helper functions",
    why: "Helpers hide rules and computations where nobody looks for them and nothing else can reuse or test them.",
    fix: "Move a rule to the domain, mapping to a mapper, an I/O step to the outbound contract and a shared step to its own handler.",
    check(scope) {
      const { place } = scope;
      const worker = place.layer === "api" && place.folders[0] === "workers";
      if (!(isHandlerPlace(place) || isAdapterPlace(place) || (worker && place.folders.length === 1))) return;
      for (const item of scope.declarations) {
        if (item.kind === "function" && !isFactory(item.name))
          scope.report(item.node, `Helper function '${item.name}' is declared.`);
        if (item.kind === "class")
          item.node.body.body
            .filter(
              (node: Node) =>
                node.type === "MethodDefinition" &&
                (node.accessibility === "private" || node.key.type === "PrivateIdentifier"),
            )
            .forEach((node: Node) => scope.report(node, `Private method '${nameOf(node.key)}' is declared.`));
        if (item.kind !== "function" || !isFactory(item.name)) continue;
        const result = returned(item.value);
        const exposed = new Set<string>(
          result?.type === "ObjectExpression"
            ? result.properties.map((node: Node) => nameOf(node.value))
            : [nameOf(result)],
        );
        walk(item.value.body, (node) => {
          const local =
            node.type === "FunctionDeclaration"
              ? node
              : node.type === "VariableDeclarator" && isFunction(node.init)
                ? node
                : undefined;
          if (local && !exposed.has(nameOf(local.id)))
            scope.report(local, `Local function '${nameOf(local.id)}' is declared.`);
        });
      }
    },
  }),
  define({
    id: "BKM075",
    title: "Query handlers only read",
    why: "Callers rely on a query to change nothing, so it can be repeated, cached and called from a command.",
    fix: "Read through a Query; when the handler changes something, move it to commands.",
    check(scope) {
      if (!isHandlerPlace(scope.place) || scope.place.folder !== "queries") return;
      for (const item of scope.imports) {
        if (item.target && (isRepositoryContract(item.target) || item.names.some((name) => /Repository$/.test(name))))
          scope.report(item.node, "A query handler uses a repository.");
        else if (item.names.some((name) => /^(UnitOfWork|TransactionManager)$/.test(name)))
          scope.report(item.node, "A query handler uses a transaction.");
        else if (item.target?.layer === "application" && item.target.folder === "commands")
          scope.report(item.node, "A query handler uses a command handler.");
      }
    },
  }),
  define({
    id: "BKM076",
    title: "Business rules are checked in the domain",
    why: "A rule checked in a handler is skipped by the next handler that changes the same data.",
    fix: "Move the check into the root, a value object or a domain service.",
    check(scope) {
      if (!isHandlerPlace(scope.place)) return;
      const rules = new Set<string>();
      for (const file of scope.files()) {
        if (file.place.folder !== "errors") continue;
        const catalog = pascal(file.place.base);
        for (const match of file.text.matchAll(/(\w+)\s*:\s*defineError\(\s*(?:ErrorCategory\.|["'])BusinessRule/g))
          rules.add(`${catalog}.${match[1]}`);
      }
      return {
        MemberExpression(node: Node) {
          if (node.parent.type !== "BinaryExpression" && rules.has(scope.text(node)))
            scope.report(node, `Business rule error '${scope.text(node)}' is raised in a handler.`);
        },
      };
    },
  }),
  define({
    id: "BKM065",
    title: "Module facades only hand the call to a handler",
    why: "Logic in api/public is not covered by the handlers' tests and grows into a second application layer.",
    fix: "Give the operation one handler that does every step and make the facade member a single call to it.",
    check(scope) {
      if (!isPublicApi(scope.place) || scope.settings.technicalModules.includes(scope.place.module)) return;
      for (const item of entries(scope)) {
        for (const member of members(item)) {
          const body = member.fn?.body;
          const single = isFunction(member.fn)
            ? body?.type === "BlockStatement"
              ? body.body.length === 1 && body.body[0].argument
              : body
            : member.fn;
          const call = single?.type === "AwaitExpression" ? single.argument : single;
          const delegates =
            call?.type === "CallExpression" ? callee(call) === "handleAsync" : nameOf(call) === "handleAsync";
          if (!delegates) scope.report(member.node, `'${member.name}' does more than call one handler.`);
        }
      }
      scope.declarations
        .filter((item) => item.kind === "function" && !isFactory(item.name))
        .forEach((item) => scope.report(item.node, `Helper '${item.name}' is declared in a facade.`));
    },
  }),
  define({
    id: "BKM066",
    title: "A module exposes one facade implementing all its contracts",
    why: "One facade keeps the entry point of a module in one place.",
    fix: "Keep create<Module>Module in api/public/<module>.module.ts and one capability interface per other file.",
    check(scope) {
      const { place } = scope;
      if (!isPublicApi(place) || scope.settings.technicalModules.includes(place.module)) return;
      if (place.folders.length > 1) scope.report(scope.program, "api/public has a subfolder.");
      const facade = place.base === `${place.module}.module`;
      for (const item of scope.declarations) {
        if (facade ? item.name !== `create${pascal(place.module)}Module` : item.kind !== "interface")
          scope.report(item.node, `'${item.name}' does not belong in '${place.file}'.`);
      }
      if (!facade && scope.declarations.length > 1)
        scope.report(scope.program, "More than one contract is declared in a file.");
      if (facade && !scope.declarations.some((item) => contractOf(item) || some(annotation(item.value), () => true)))
        scope.report(scope.program, "The facade does not declare the contracts it implements.");
    },
  }),
];
