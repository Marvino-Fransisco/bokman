import { callee, isFunction, nameOf, receiver, unwrap, walk, type Node } from "../../linter/ast";
import { define } from "../../linter/define";
import { isEntity, isOutbound, isPublicApi, pascal, type Place } from "../../linter/place";

const STAMPS = /^(id|createdAt|updatedAt|deletedAt)$/;
const MAKES_ID = /^(randomUUID|uuid|uuidv[1-7]|v[1-7]|nanoid|createId|ulid)$/;
const SERIALIZES = /^(serialize|deserialize|parse|encode|decode)[A-Z]/;
const snake = (text: string) => text.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
const inSchema = (place: Place) => place.layer === "infrastructure" && /\.schema$/.test(place.base);

function columnName(value: Node): Node | undefined {
  let current = unwrap(value);
  while (current?.type === "CallExpression" && current.callee.type === "MemberExpression")
    current = unwrap(current.callee.object);
  const name = current?.type === "CallExpression" ? current.arguments[0] : undefined;
  return name?.type === "Literal" && typeof name.value === "string" ? name : undefined;
}

export const boundaryRules = [
  define({
    id: "BKM080",
    title: "A column keeps the name of its property",
    why: "A column under another name has to be looked up in the schema every time a query, an index or a migration names it.",
    fix: "Remove the name from the column so it follows the property, or rename the column in a migration.",
    check(scope) {
      if (!inSchema(scope.place)) return;
      return {
        "CallExpression > ObjectExpression > Property"(node: Node) {
          const table = node.parent.parent;
          if (!/^(pgTable|table)$/.test(callee(table)) || table.arguments[1] !== node.parent) return;
          const name = columnName(node.value);
          const property = nameOf(node.key);
          if (name && name.value !== property && name.value !== snake(property))
            scope.report(name, `Column '${name.value}' maps the property '${property}'.`);
        },
      };
    },
  }),
  define({
    id: "BKM081",
    title: "Outbound contracts are named after their role",
    why: "Port says where an interface sits, not what it does; a role such as Store, Reader, Gateway, Queue or Sender tells a handler what it gets.",
    fix: "Rename the contract after its role, such as PaymentGateway or ReceiptStore, with its file.",
    check(scope) {
      if (!isOutbound(scope.place)) return;
      scope.declarations
        .filter((item) => /^(interface|type)$/.test(item.kind) && /Port$/.test(item.name))
        .forEach((item) => scope.report(item.node, `'${item.name}' ends with Port.`));
    },
  }),
  define({
    id: "BKM082",
    title: "Outbound contracts declare only methods",
    why: "A property on a contract is state an adapter has to keep, and a caller cannot await or cancel it.",
    fix: "Turn the property into a method, or move the data to a DTO the method returns.",
    check(scope) {
      if (!isOutbound(scope.place) || scope.place.area !== "modules") return;
      for (const item of scope.declarations.filter((entry) => entry.kind === "interface"))
        for (const member of item.node.body.body as Node[]) {
          const type = member.typeAnnotation?.typeAnnotation?.type;
          if (
            member.type === "TSIndexSignature" ||
            (member.type === "TSPropertySignature" && type !== "TSFunctionType")
          )
            scope.report(member, `'${item.name}' declares ${nameOf(member.key) || "an index"} as data.`);
        }
    },
  }),
  define({
    id: "BKM083",
    title: "Every outbound contract is used by its module",
    why: "A contract only infrastructure knows is no contract: nothing in the module depends on it, so it is dead code or a second way around the handlers.",
    fix: "Let a handler take the contract, or remove it with its adapter.",
    check(scope) {
      const { place } = scope;
      if (!isOutbound(place) || place.area !== "modules") return;
      const users = scope
        .files()
        .filter(
          (file) =>
            file.place.module === place.module &&
            /^(application|api)$/.test(file.place.layer) &&
            file.place.path !== place.path,
        );
      scope.declarations
        .filter((item) => item.kind === "interface" && item.exported)
        .filter((item) => !users.some((file) => new RegExp(`\\b${item.name}\\b`).test(file.text)))
        .forEach((item) => scope.report(item.node, `Nothing in application or api uses '${item.name}'.`));
    },
  }),
  define({
    id: "BKM084",
    title: "A serializers folder of a provider only reads and writes its wire format",
    why: "Mapping hidden in a serializer is not found where mappers are, and a wire format mixed with mapping changes for two reasons.",
    fix: "Keep serialize…, deserialize…, parse…, encode… and decode… functions in v<N>/serializers and move to<Target> functions to v<N>/mappers.",
    check(scope) {
      if (!/\/infrastructure\/.*\/v\d+\/serializers\//.test(scope.place.path)) return;
      scope.declarations
        .filter((item) => item.exported && !(item.kind === "function" && SERIALIZES.test(item.name)))
        .forEach((item) => scope.report(item.node, `'${item.name}' is not a serializer.`));
    },
  }),
  define({
    id: "BKM085",
    title: "An external entity keeps the id of its source",
    why: "A copy of a record another system owns is found again by the id of that system; an id made here breaks the link.",
    fix: "Take id as a parameter of create<Name> and pass it on unchanged.",
    check(scope) {
      if (!isEntity(scope.place)) return;
      const name = pascal(scope.place.base.replace(/\.entity$/, ""));
      const type = scope.declarations.find((item) => item.name === name);
      let external = false;
      walk(type?.node, (node) => {
        if (node.type === "TSTypeReference" && nameOf(node.typeName) === "ExternalEntity") external = true;
      });
      if (!external) return;
      const create = scope.declarations.find((item) => item.kind === "function" && item.name === `create${name}`);
      if (!create) return;
      const params = new Set<string>();
      (create.value.params as Node[]).forEach((param) =>
        walk(param, (node) => {
          if (node.type === "Identifier") params.add(node.name);
        }),
      );
      let taken = params.has("id");
      walk(create.value.body, (node) => {
        if (node.type === "MemberExpression" && nameOf(node.property) === "id" && params.has(nameOf(node.object)))
          taken = true;
      });
      if (!taken) scope.report(create.node, `create${name} does not take the id of the source.`);
      walk(create.value.body, (node) => {
        if (node.type === "CallExpression" && MAKES_ID.test(callee(node)))
          scope.report(node, `${callee(node)} makes the id of an external entity.`);
      });
    },
  }),
  define({
    id: "BKM086",
    title: "Repositories store the id and the audit stamps the entity carries",
    why: "An id, a creation date or a deletion date written by a repository is a change the root never made, so its rules and its events are skipped.",
    fix: "Set the value in a function of the root and store what the entity holds, such as deletedAt: order.deletedAt.",
    check(scope) {
      const { place } = scope;
      if (place.area !== "modules" || place.layer !== "infrastructure" || place.folder !== "repositories") return;
      return {
        "CallExpression > ObjectExpression > Property"(node: Node) {
          if (!/^(set|values)$/.test(callee(node.parent.parent)) || !STAMPS.test(nameOf(node.key))) return;
          const value = unwrap(node.value);
          if (!/^(Identifier|MemberExpression)$/.test(value?.type ?? ""))
            scope.report(node, `'${nameOf(node.key)}' is written by the repository.`);
        },
      };
    },
  }),
  define({
    id: "BKM087",
    title: "A technical module uses no business module",
    why: "A technical module offers one capability to every module; when it knows a business module, the two depend on each other and the capability cannot be reused.",
    fix: "Use the shared kernel or the api/public of another technical module, and let the business module call the technical one from its infrastructure.",
    check(scope) {
      const { place, settings } = scope;
      const technical = (name: string) => settings.technicalModules.includes(name);
      if (place.area !== "modules" || !technical(place.module)) return;
      scope.imports
        .filter((item) => item.target?.area === "modules" && item.target.module !== place.module)
        .forEach((item) => {
          const target = item.target!;
          if (!technical(target.module))
            scope.report(
              item.node,
              `The technical module '${place.module}' uses the business module '${target.module}'.`,
            );
          else if (!isPublicApi(target))
            scope.report(item.node, `'${place.module}' uses '${target.module}' outside its api/public.`);
        });
    },
  }),
  define({
    id: "BKM088",
    title: "A transaction calls another module only where that module joins it",
    why: "A call that opens its own connection commits or fails apart from the transaction around it, and half of the work stays when the other half is rolled back.",
    fix: "Let the owner declare the member as JoinsCallerTransaction<…> in its api/public after checking that it really uses the caller's transaction, or make the call before or after the transaction. Never remove or split a transaction to pass this rule.",
    check(scope) {
      const { place, settings } = scope;
      if (place.area !== "modules" || settings.technicalModules.includes(place.module)) return;
      const foreign = new Map<string, Place>();
      for (const item of scope.imports) {
        const target = item.target;
        if (!target || target.area !== "modules" || target.module === place.module || !isPublicApi(target)) continue;
        if (settings.technicalModules.includes(target.module)) continue;
        item.names.forEach((name) => foreign.set(name, target));
      }
      if (foreign.size === 0) return;
      const holders = new Map<string, string>();
      walk(scope.program, (node) => {
        const type = node.type === "Identifier" ? node.typeAnnotation?.typeAnnotation : undefined;
        if (type?.type === "TSTypeReference" && foreign.has(nameOf(type.typeName)))
          holders.set(node.name, nameOf(type.typeName));
      });
      const joins = (contract: string, member: string) => {
        const target = foreign.get(contract)!;
        const text = scope.files().find((file) => file.place.path === target.path)?.text ?? "";
        return new RegExp(`\\b${member}\\s*:\\s*JoinsCallerTransaction\\s*<`).test(text);
      };
      return {
        CallExpression(node: Node) {
          if (callee(node) !== "runAsync" || !/(unitOfWork|transactions?|uow)$/i.test(receiver(node))) return;
          const work = node.arguments[0];
          if (!isFunction(work)) return;
          walk(work.body, (call) => {
            if (call.type !== "CallExpression") return;
            const contract = holders.get(receiver(call));
            if (contract && !joins(contract, callee(call)))
              scope.report(
                call,
                `${receiver(call)}.${callee(call)} of ${contract} runs inside a transaction it does not join.`,
              );
          });
        },
      };
    },
  }),
  define({
    id: "BKM089",
    title: "An enumeration is stored by the name of its member",
    why: "A number in a column means nothing without the code, and it changes meaning when a member is inserted or reordered.",
    fix: 'Declare the members as text, such as ["Draft", "Paid"] as const or Draft = "Draft", and store the column as text; a column that holds numbers needs a migration that also rewrites the rows.',
    check(scope) {
      const { place } = scope;
      if (place.area !== "modules" && place.area !== "shared-kernel") return;
      const numeric = (node: Node) => typeof unwrap(node)?.value === "number";
      if (place.folder === "enumerations") {
        for (const item of scope.declarations) {
          if (item.kind === "enum")
            ((item.node.body?.members ?? item.node.members) as Node[])
              .filter((member) => !member.initializer || numeric(member.initializer))
              .forEach((member) => scope.report(member, `'${nameOf(member.id)}' is a number.`));
          const value = item.kind === "const" ? unwrap(item.node.init) : undefined;
          const values: Node[] =
            value?.type === "ArrayExpression"
              ? value.elements
              : value?.type === "ObjectExpression"
                ? value.properties.map((property: Node) => property.value)
                : [];
          values
            .filter((entry) => entry && numeric(entry))
            .forEach((entry) => scope.report(entry, `'${item.name}' holds the number ${scope.text(entry)}.`));
        }
        return;
      }
      if (!inSchema(place)) return;
      const enumerations = new Set(
        scope.imports.filter((item) => item.target?.folder === "enumerations").flatMap((item) => item.names),
      );
      return {
        CallExpression(node: Node) {
          if (callee(node) !== "$type") return;
          const type = (node.typeArguments ?? node.typeParameters)?.params?.[0];
          let column = unwrap(node.callee.object);
          while (column?.type === "CallExpression" && column.callee.type === "MemberExpression")
            column = unwrap(column.callee.object);
          if (
            type?.type === "TSTypeReference" &&
            enumerations.has(nameOf(type.typeName)) &&
            /^(integer|smallint|bigint|serial|numeric)$/.test(callee(column))
          )
            scope.report(node, `${nameOf(type.typeName)} is stored as ${callee(column)}.`);
        },
      };
    },
  }),
];
