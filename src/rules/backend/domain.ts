import { isFunction, nameOf, some, typeNames, walk, type Node } from "../../linter/ast";
import { define } from "../../linter/define";
import { isEntity, isOutbound, isRepositoryContract, pascal, plural } from "../../linter/place";

const isRoot = (folders: string[]) => folders.length === 1;
export const HIGH_RISK = ["Email", "PhoneNumber", "Price", "Amount", "Currency", "Url"];
const LENGTH = /(_MAX_LENGTH$|^MAX_\w*LENGTH$|MaxLength$)/;

export const domainRules = [
  define({
    id: "BKM023",
    title: "Entities are created through create<Name> and are read-only outside their functions",
    why: "No caller can write an entity property directly or skip the rules of its factory.",
    fix: "Mark every property readonly and export create<Name>; change state through functions of the entity that return a new one.",
    check(scope) {
      if (!isEntity(scope.place)) return;
      const name = pascal(scope.place.base.replace(/\.entity$/, ""));
      const type = scope.declarations.find((item) => item.name === name);
      if (!type) return scope.report(scope.program, `'${scope.place.file}' does not declare '${name}'.`);
      if (type.kind === "class") {
        const body = type.node.body.body as Node[];
        if (!body.some((node) => node.kind === "constructor" && node.accessibility === "private"))
          scope.report(type.node, `'${name}' has no private constructor.`);
        if (!body.some((node) => node.static && nameOf(node.key) === "create"))
          scope.report(type.node, `'${name}' has no static create.`);
        body
          .filter((node) => node.type === "PropertyDefinition" && !node.readonly && node.accessibility !== "private")
          .forEach((node) => scope.report(node, `'${nameOf(node.key)}' is publicly writable.`));
        return;
      }
      walk(type.node, (node) => {
        if (node.type === "TSPropertySignature" && !node.readonly)
          scope.report(node, `'${nameOf(node.key)}' is writable.`, (fixer) =>
            fixer.insertTextBefore(node, "readonly "),
          );
      });
      if (
        !scope.declarations.some((item) => item.kind === "function" && item.exported && item.name === `create${name}`)
      )
        scope.report(type.node, `'create${name}' is missing.`);
    },
  }),
  define({
    id: "BKM034",
    title: "Entities extend BaseEntity",
    why: "BaseEntity carries the id and the audit fields every entity needs.",
    fix: "Intersect the type with BaseEntity from shared-kernel/domain/entities, or extend it.",
    check(scope) {
      if (!isEntity(scope.place) || scope.place.area !== "modules") return;
      const name = pascal(scope.place.base.replace(/\.entity$/, ""));
      const type = scope.declarations.find((item) => item.name === name);
      if (
        type &&
        !typeNames(type.node).some((item) => /^(Base|External)Entity$/.test(item)) &&
        !/^(Base|External)Entity$/.test(nameOf(type.node.superClass))
      )
        scope.report(type.node, `'${name}' does not extend BaseEntity.`);
    },
  }),
  define({
    id: "BKM038",
    title: "Modules do not declare exceptions",
    why: "One exception with a typed catalog entry lets the HTTP layer map every failure the same way.",
    fix: "Throw new ErrorException(<Concept>Error.<reason>) from the shared kernel.",
    check(scope) {
      if (scope.place.area !== "modules") return;
      return {
        ClassDeclaration(node: Node) {
          if (/(Error|Exception)$/.test(nameOf(node.superClass)))
            scope.report(node, `'${node.id?.name}' is a custom exception.`);
        },
        ThrowStatement(node: Node) {
          if (node.argument.type === "NewExpression" && nameOf(node.argument.callee) === "Error")
            scope.report(node, "A plain Error is thrown.");
        },
      };
    },
  }),
  define({
    id: "BKM039",
    title: "Domain errors are grouped by concept in an errors folder",
    why: "Errors of one responsibility stay together and keep stable public codes.",
    fix: 'Export one <Concept>Error catalog of defineError(category, "<Module>.<Concept>.<Reason>", message) from errors/<concept>.error.ts.',
    check(scope) {
      const inside = scope.place.folder === "errors";
      if (inside && scope.place.area === "modules") {
        if (!/\.error$/.test(scope.place.base))
          scope.report(scope.program, `'${scope.place.file}' is not named <concept>.error.ts.`);
        const expected = pascal(scope.place.base);
        scope.declarations
          .filter((item) => item.name !== expected || item.kind !== "const")
          .forEach((item) => scope.report(item.node, `'${item.name}' is not the catalog '${expected}'.`));
      }
      return {
        "CallExpression[callee.name='defineError']"(node: Node) {
          if (!inside) scope.report(node, "An error is defined outside an errors folder.");
          const code = node.arguments[1];
          const concept = pascal(scope.place.base).replace(/Error$/, "");
          const owner = pascal(scope.place.module);
          const prefix = concept === owner ? `${owner}.` : `${owner}.${concept}.`;
          if (scope.place.area === "modules" && typeof code?.value === "string" && !code.value.startsWith(prefix))
            scope.report(code, `The error code '${code.value}' does not start with '${prefix}'.`);
          if (code?.type !== "Literal" || !/^[A-Z]\w*(\.[A-Z]\w*){1,2}$/.test(String(code.value)))
            scope.report(node, "The error code is not <Owner>.<Reason> or <Module>.<Concept>.<Reason>.");
        },
      };
    },
  }),
  define({
    id: "BKM058",
    title: "Entity properties with high-risk names use a value object",
    why: "Emails, prices, currencies and URLs carry rules that a bare primitive does not enforce.",
    fix: "Use or create a value object for the property.",
    check(scope) {
      if (!isEntity(scope.place)) return;
      const pattern = new RegExp(`(${[...HIGH_RISK, ...scope.settings.highRiskNames].join("|")})$`, "i");
      const inspect = (node: Node) => {
        const type = node.typeAnnotation?.typeAnnotation;
        if (pattern.test(nameOf(node.key)) && some(type, (item) => /^TS(String|Number|BigInt)Keyword$/.test(item.type)))
          scope.report(node, `'${nameOf(node.key)}' is a primitive.`);
      };
      return { TSPropertySignature: inspect, PropertyDefinition: inspect };
    },
  }),
  define({
    id: "BKM059",
    title: "Value objects add a rule, normalization or behavior",
    why: "A value object that only wraps one value costs mapping code and protects nothing.",
    fix: "Add the invariant, normalization or behavior the value needs, or use the primitive.",
    check(scope) {
      if (scope.place.layer !== "domain" || scope.place.folder !== "value-objects") return;
      if (scope.declarations.some((item) => item.value?.type === "TSTypeLiteral" && item.value.members.length > 1))
        return;
      const functions = scope.declarations.filter((item) => item.kind === "function" || item.kind === "class");
      const guarded = functions.some((item) =>
        some(
          item.value.body,
          (node) =>
            /^(IfStatement|ThrowStatement|SwitchStatement|ConditionalExpression|CallExpression)$/.test(node.type) ||
            node.operator === "??",
        ),
      );
      if (!guarded) scope.report(scope.program, `'${scope.place.file}' only wraps a value.`);
    },
  }),
  define({
    id: "BKM063",
    title: "The domain checks every length it declares",
    why: "A length that sizes a column but is never checked means the domain accepts values the column rejects.",
    fix: "Reject, cut or guard with the constant in an entity or value object, or delete it.",
    check(scope) {
      if (scope.place.layer !== "domain" || scope.place.folder !== "constants") return;
      for (const item of scope.declarations.filter((candidate) => LENGTH.test(candidate.name))) {
        const used = scope
          .files()
          .some(
            (file) =>
              file.place.layer === "domain" &&
              !file.place.isTest &&
              !/^(constants|errors)$/.test(file.place.folder) &&
              new RegExp(`\\b${item.name}\\b`).test(file.text),
          );
        if (!used) scope.report(item.node, `'${item.name}' is never checked in the domain.`);
      }
    },
  }),
  define({
    id: "BKM070",
    title: "Domain holds one folder per aggregate, shared and services",
    why: "One folder with one root per aggregate shows what is changed and saved together.",
    fix: "Use domain/<plural-root>/<root>.entity.ts with <root>-repository.ts beside it and entities, value-objects, enumerations, errors, constants below it, or domain/shared or domain/services.",
    check(scope) {
      const { place } = scope;
      if (place.area !== "modules" || place.layer !== "domain") return;
      const [aggregate, ...rest] = place.folders;
      const inner = rest.join("/");
      const flat = /^(entities|value-objects|enumerations|errors|constants|repositories)$/;
      const fail = (detail: string) => scope.report(scope.program, detail);
      if (!aggregate || flat.test(aggregate))
        return fail(`'${place.path}' is not inside an aggregate, shared or services.`);
      if (aggregate === "services") return inner ? fail("domain/services has a subfolder.") : undefined;
      if (aggregate === "shared")
        return /^(value-objects|enumerations|errors|constants)$/.test(inner)
          ? undefined
          : fail(`'${place.path}' is not allowed in domain/shared.`);
      if (inner) {
        if (!flat.test(inner) || inner === "repositories") return fail(`'${inner}' is not an aggregate folder.`);
        const rooted = scope
          .files()
          .some(
            (file) =>
              file.place.module === place.module && isEntity(file.place) && file.place.folders.join("/") === aggregate,
          );
        return rooted ? undefined : fail(`'domain/${aggregate}' has no root.`);
      }
      const root = place.base.replace(/(\.entity|-repository|\.repository)$/, "");
      if (root === place.base || plural(root, scope.settings.irregularPlurals) !== aggregate)
        fail(`'${place.file}' is not the root or repository of '${aggregate}'.`);
    },
  }),
  define({
    id: "BKM071",
    title: "Only an aggregate creates and changes its child entities",
    why: "A child created or changed from outside skips the rules of the root.",
    fix: "Add a function to the root and call it.",
    check(scope) {
      for (const item of scope.imports) {
        const { target } = item;
        if (!target || item.typeOnly || target.layer !== "domain" || target.folders[1] !== "entities") continue;
        const owner =
          scope.place.layer === "domain" &&
          scope.place.module === target.module &&
          scope.place.folders[0] === target.folders[0];
        if (!owner) scope.report(item.node, `Functions of the child '${target.base}' are used outside its aggregate.`);
      }
    },
  }),
  define({
    id: "BKM072",
    title: "A domain service is one stateless function over several aggregate roots",
    why: "With state, data access or several functions it turns into a second application layer.",
    fix: "Export one synchronous function that takes at least two roots.",
    check(scope) {
      if (scope.place.layer !== "domain" || scope.place.folders[0] !== "services") return;
      const [first, ...others] = scope.declarations;
      others.forEach((item) => scope.report(item.node, `'${item.name}' is an extra declaration in a domain service.`));
      if (!first) return;
      if (first.kind !== "function") return scope.report(first.node, `'${first.name}' is not a function.`);
      if (first.value.async) scope.report(first.node, "A domain service is asynchronous.");
      if (
        some(
          first.value.body,
          (node) =>
            isFunction(node) && (node.type === "FunctionDeclaration" || node.parent.type === "VariableDeclarator"),
        )
      )
        scope.report(first.node, "A domain service declares a helper function.");
      scope.imports
        .filter((item) => item.target && (isRepositoryContract(item.target) || isOutbound(item.target)))
        .forEach((item) => scope.report(item.node, "A domain service uses an outbound contract."));
      const roots = new Set(
        scope.imports
          .filter((item) => item.target && isEntity(item.target) && isRoot(item.target.folders))
          .flatMap((item) => item.names),
      );
      const used = new Set(
        [...first.value.params, first.value.returnType]
          .flatMap((node: Node) => typeNames(node))
          .filter((name: string) => roots.has(name)),
      );
      if (used.size < 2) scope.report(first.node, `'${first.name}' does not take two aggregate roots.`);
    },
  }),
  define({
    id: "BKM073",
    title: "Aggregates refer to each other by id",
    why: "An object reference loads, changes and saves two aggregates as one.",
    fix: "Store the id of the other root and move shared types to domain/shared.",
    check(scope) {
      const { place } = scope;
      if (place.layer !== "domain" || place.area !== "modules" || /^(shared|services)$/.test(place.folders[0] ?? ""))
        return;
      scope.imports
        .filter(
          (item) =>
            item.target?.layer === "domain" &&
            item.target.module === place.module &&
            item.target.folders[0] !== place.folders[0] &&
            item.target.folders[0] !== "shared",
        )
        .forEach((item) => scope.report(item.node, `'${place.folders[0]}' refers to '${item.target!.folders[0]}'.`));
    },
  }),
  define({
    id: "BKM074",
    title: "Repositories only load roots to change them, add, save, remove and clean up",
    why: "Other reads are read models and belong in queries. A raw INSERT, UPDATE or MERGE in a repository changes rows without the root, so its rules are skipped.",
    fix: "Use get…, add, save, remove, delete… or purge…; move everything else to a Query. Replace a raw write by adding the root, or by loading it, calling its method and saving it.",
    check(scope) {
      if (scope.place.layer === "infrastructure" && scope.place.folder === "repositories")
        return {
          CallExpression(node: Node) {
            if (scope.text(node.callee) !== "sql.raw") return;
            const argument = node.arguments[0];
            const owner = argument?.type === "MemberExpression" ? nameOf(argument.object) : nameOf(argument);
            const name = argument?.type === "MemberExpression" ? nameOf(argument.property) : owner;
            const target = scope.imports.find(
              (item) => item.target?.folder === "sql" && item.names.includes(owner),
            )?.target;
            const text = target && scope.files().find((file) => file.place.path === target.path)?.text;
            const verb =
              text && name
                ? new RegExp(`\\b${name}\\s*[:=]\\s*[\`'"]\\s*(INSERT|UPDATE|MERGE)\\b`, "i").exec(text)?.[1]
                : undefined;
            if (verb) scope.report(node, `A repository runs a raw ${verb.toUpperCase()} statement.`);
          },
        };
      if (!isRepositoryContract(scope.place)) return;
      const root = pascal(scope.place.base.replace(/[-.]repository$/, ""));
      return {
        "TSInterfaceBody > TSMethodSignature"(node: Node) {
          const name = nameOf(node.key);
          if (!/^(get|add|save|remove|delete|purge)([A-Z]|$)/.test(name))
            return scope.report(node, `'${name}' is not a repository operation.`);
          const result = scope
            .text(node.returnType?.typeAnnotation ?? node.key)
            .replace(/^Promise<(.*)>$/s, "$1")
            .replace(/\s*\|\s*(undefined|null)\b/g, "")
            .trim();
          const many = result
            .replace(/^readonly\s+/, "")
            .replace(/^(ReadonlyArray|Array)<(.*)>$/, "$2")
            .replace(/(\[\])+$/, "");
          const expected = /^get/.test(name)
            ? many === root
            : /^(delete|purge)/.test(name)
              ? /^(number|void)$/.test(result)
              : result === "void";
          if (!expected) scope.report(node, `'${name}' returns '${result}'.`);
        },
        "TSInterfaceBody > TSPropertySignature"(node: Node) {
          scope.report(node, `'${nameOf(node.key)}' is not a method.`);
        },
      };
    },
  }),
  define({
    id: "BKM035",
    title: "One enum per file",
    why: "One enum per file keeps enums easy to find.",
    fix: "Move each extra enum to its own file in the same enumerations folder.",
    check(scope) {
      if (scope.place.folder !== "enumerations") return;
      const types = scope.declarations.filter((item) => item.kind === "enum" || item.kind === "type");
      types.slice(1).forEach((item) => scope.report(item.node, `'${item.name}' is a second enum.`));
      scope.declarations
        .filter((item) => item.kind === "function" || isFunction(item.value))
        .forEach((item) => scope.report(item.node, `'${item.name}' is not an enum.`));
    },
  }),
  define({
    id: "BKM036",
    title: "Use the enum from the innermost layer",
    why: "One meaning has one enum, owned by the innermost layer.",
    fix: "Delete the outer enum and use the inner one.",
    check(scope) {
      const order = ["domain", "application", "api", "infrastructure"];
      const { place } = scope;
      if (place.folder !== "enumerations") return;
      for (const item of scope.declarations.filter(
        (candidate) => candidate.kind === "enum" || candidate.kind === "type",
      )) {
        const inner = scope
          .files()
          .find(
            (file) =>
              file.place.module === place.module &&
              file.place.folder === "enumerations" &&
              order.indexOf(file.place.layer) < order.indexOf(place.layer) &&
              new RegExp(`(type|enum) ${item.name}\\b`).test(file.text),
          );
        if (inner) scope.report(item.node, `'${item.name}' already exists in '${inner.place.path}'.`);
      }
    },
  }),
];
