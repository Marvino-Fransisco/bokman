import { camel, kebab, pascal } from "../../linter/place";
import { HIGH_RISK } from "../../rules/backend/domain";
import { UsageError } from "../shared/context";
import type { Draft } from "./draft";
import { applicationOf, entityFile, postgresOf, type Names } from "./names";
import {
  addArgument,
  addImport,
  addObjectProperty,
  addParameter,
  addReturnedProperty,
  addTypeMember,
  find,
  functionNamed,
  hasMember,
  isCallTo,
  parse,
  relativeImport,
} from "./source";
import ts from "typescript";

type Primitive = { ts: string; column: string; builder: string; schema: string; sample: string };
export type Field = {
  name: string;
  optional: boolean;
  primitive: Primitive;
  valueObject?: { type: string; file: string };
};

const PRIMITIVES: Record<string, Primitive> = {
  string: { ts: "string", column: "text", builder: "text()", schema: "t.String()", sample: '"First"' },
  number: { ts: "number", column: "doublePrecision", builder: "doublePrecision()", schema: "t.Number()", sample: "1" },
  integer: { ts: "number", column: "integer", builder: "integer()", schema: "t.Integer()", sample: "1" },
  boolean: { ts: "boolean", column: "boolean", builder: "boolean()", schema: "t.Boolean()", sample: "true" },
  date: {
    ts: "Date",
    column: "timestamp",
    builder: "timestamp({ withTimezone: true })",
    schema: "t.Date()",
    sample: 'new Date("2026-01-01")',
  },
};

export function parseField(draft: Draft, x: Names, text: string): Field {
  const match = /^([a-zA-Z][\w-]*):([A-Za-z][\w-]*)(\?)?$/.exec(text.trim());
  if (!match)
    throw new UsageError(`'${text}' is not a field; write name:type, such as "title:string" or "note:string?"`);
  const name = camel(kebab(match[1]!));
  const optional = match[3] === "?";
  const primitive = PRIMITIVES[match[2]!];
  if (primitive) {
    if (new RegExp(`(${HIGH_RISK.join("|")})$`, "i").test(name))
      throw new UsageError(
        `${name} needs a value object (BKM058): bokman add value-object <name> --module ${x.module} --aggregate ${x.root}`,
      );
    return { name, optional, primitive };
  }
  const type = pascal(match[2]!);
  const folders = [`${x.base}/domain/${x.folder}`, `${x.base}/domain/shared`, "shared-kernel/domain"];
  const file = folders
    .map((folder) => `${folder}/value-objects/${kebab(match[2]!)}.ts`)
    .find((item) => draft.exists(item));
  const base = file && /=\s*(string|number)\s*&/.exec(draft.read(file))?.[1];
  if (!file || !base)
    throw new UsageError(
      `${match[2]} is not a type; use ${Object.keys(PRIMITIVES).join(", ")} or an existing value object over a string or number`,
    );
  return { name, optional, primitive: PRIMITIVES[base]!, valueObject: { type, file } };
}

const domainType = (field: Field) =>
  `${field.valueObject?.type ?? field.primitive.ts}${field.optional ? " | null" : ""}`;

function fromRequest(field: Field): string {
  const value = `request.${field.name}`;
  if (!field.valueObject) return field.optional ? `${value} ?? null` : value;
  const created = `create${field.valueObject.type}(${value})`;
  return field.optional ? `${value} === undefined ? null : ${created}` : created;
}

const path = (from: string, to: string) =>
  to.startsWith("shared-kernel/") ? `@/${to.replace(/\.ts$/, "")}` : relativeImport(from, to);

function withValueObject(text: string, file: string, field: Field, value: boolean): string {
  if (!field.valueObject) return text;
  return addImport(
    text,
    value ? `create${field.valueObject.type}` : field.valueObject.type,
    path(file, field.valueObject.file),
    !value,
  );
}

function addToSchema(text: string, variable: string, property: string): string | undefined {
  const declared = find(
    parse(text),
    (node): node is ts.VariableDeclaration => ts.isVariableDeclaration(node) && node.name.getText() === variable,
  );
  const object = declared?.initializer && find(declared.initializer, ts.isObjectLiteralExpression);
  return object && addObjectProperty(text, object, property);
}

function addToSelect(text: string, property: string): string | undefined {
  const call = find(
    parse(text),
    (node): node is ts.CallExpression =>
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "select",
  );
  const object = call?.arguments[0];
  return object && ts.isObjectLiteralExpression(object) ? addObjectProperty(text, object, property) : undefined;
}

export function addField(draft: Draft, x: Names, field: Field, child?: string): void {
  const owner = child ? pascal(child) : x.R;
  const entity = child ? `${x.base}/domain/${x.folder}/entities/${child}.entity.ts` : entityFile(x);
  const source = draft.read(entity);
  if (hasMember(source, field.name)) throw new UsageError(`${owner} already has ${field.name}; nothing was changed`);
  const typed = addTypeMember(source, owner, `readonly ${field.name}: ${domainType(field)};`);
  if (!typed) throw new UsageError(`${entity} does not declare ${owner} as an object type; nothing was changed`);
  draft.set(entity, withValueObject(typed, entity, field, false));

  const create = `create${owner}`;
  const parameter = `${field.name}: ${domainType(field)}`;
  const factory = functionNamed(parse(draft.read(entity)), create);
  const simple = factory?.parameters.some((item) => item.name.getText() === "now") ?? false;
  const created =
    simple &&
    draft.change(
      entity,
      (text) => {
        const changed = addParameter(text, create, parameter, "now");
        return changed && addReturnedProperty(changed, create, field.name);
      },
      `set ${field.name} in ${create}: it has its own logic`,
    );
  if (!simple) draft.next.push(`set ${field.name} in ${create}: it has its own logic`);

  const schemas = draft
    .files(postgresOf(x))
    .filter((file) => file.endsWith(`/${child ?? x.root}.schema.ts`) && /\.table\(/.test(draft.read(file)));
  for (const schema of schemas) {
    draft.change(
      schema,
      (text) => {
        const call = find(
          parse(text),
          (node): node is ts.CallExpression =>
            ts.isCallExpression(node) &&
            ts.isPropertyAccessExpression(node.expression) &&
            node.expression.name.text === "table",
        );
        const columns = call?.arguments[1];
        if (!columns || !ts.isObjectLiteralExpression(columns)) return undefined;
        const column = `${field.name}: ${field.primitive.builder}${field.valueObject ? `.$type<${field.valueObject.type}>()` : ""}${field.optional ? "" : ".notNull()"}`;
        return withValueObject(
          addImport(addObjectProperty(text, columns, column), field.primitive.column, "drizzle-orm/pg-core", false),
          schema,
          field,
          false,
        );
      },
      `add the column of ${field.name} to ${schema}`,
    );
    if (!draft.isNew(schema))
      draft.next.push(`create the migration${field.optional ? "" : `; existing rows need a value for ${field.name}`}`);
  }
  if (child) {
    if (created) draft.next.push(`pass ${field.name} where ${create} is called`);
    return;
  }
  if (created) passToHandlers(draft, x, field);
  expose(draft, x, field);
}

function passToHandlers(draft: Draft, x: Names, field: Field): void {
  const application = applicationOf(x);
  const member = `readonly ${field.name}${field.optional ? "?" : ""}: ${field.primitive.ts}${field.optional ? " | undefined" : ""};`;
  const create = `create${x.R}`;
  const handled = new Set<string>([entityFile(x)]);
  for (const operation of ["create", "update"]) {
    const name = `${operation}-${x.root}`;
    const call = `${operation}${x.R}`;
    const handler = `${application}/commands/${name}.handler.ts`;
    const request = `${application}/dtos/request/${name}.request.ts`;
    if (!draft.exists(handler) || !draft.exists(request)) continue;
    if (operation === "update") {
      const changed = draft.change(
        entityFile(x),
        (text) => {
          const added = addParameter(text, call, `${field.name}: ${domainType(field)}`, "now");
          return added && addReturnedProperty(added, call, field.name);
        },
        `add ${field.name} to ${call} of ${entityFile(x)} when it may change`,
      );
      if (!changed) continue;
    }
    if (!find(parse(draft.read(handler)), isCallTo(call))) {
      draft.next.push(`pass ${field.name} in ${handler}`);
      continue;
    }
    draft.set(
      handler,
      withValueObject(
        addArgument(draft.read(handler), call, fromRequest(field), { beforeLast: true }),
        handler,
        field,
        true,
      ),
    );
    draft.change(
      request,
      (text) => addTypeMember(text, `${pascal(name)}Request`, member),
      `add ${field.name} to ${request}`,
    );
    handled.add(handler);
    const controller = draft
      .files(`${x.base}/api/http/controllers`)
      .find((file) => draft.read(file).includes(`const ${call}Body`));
    if (controller)
      draft.change(
        controller,
        (text) =>
          addToSchema(
            text,
            `${call}Body`,
            `${field.name}: ${field.optional ? `t.Optional(${field.primitive.schema})` : field.primitive.schema}`,
          ),
        `accept ${field.name} in ${controller}`,
      );
  }
  const callers = [...draft.files("modules"), ...draft.files("tests"), ...draft.files("hosts")].filter(
    (file) => !handled.has(file) && find(parse(draft.read(file)), isCallTo(create)),
  );
  for (const caller of callers) {
    if (field.optional && caller.startsWith("tests/"))
      draft.set(caller, addArgument(draft.read(caller), create, "null", { beforeLast: true }));
    else draft.next.push(`pass ${field.name} to ${create} in ${caller}`);
  }
  if (!field.optional && !draft.isNew(entityFile(x)))
    draft.next.push(`send ${field.name} in the tests and clients that create or update a ${x.root}`);
}

function expose(draft: Draft, x: Names, field: Field): void {
  const application = applicationOf(x);
  const result = `${application}/dtos/result/${x.root}.result.ts`;
  const response = `${application}/dtos/response/${x.root}.response.ts`;
  const mapper = `${application}/mappers/${x.root}.mapper.ts`;
  if (![result, response, mapper].every((file) => draft.exists(file))) return;
  const member = `readonly ${field.name}: ${field.primitive.ts}${field.optional ? " | null" : ""};`;
  draft.change(result, (text) => addTypeMember(text, `${x.R}Result`, member), `add ${field.name} to ${result}`);
  draft.change(response, (text) => addTypeMember(text, `${x.R}Response`, member), `add ${field.name} to ${response}`);
  draft.change(
    mapper,
    (text) => addReturnedProperty(text, `to${x.R}Response`, `${field.name}: result.${field.name}`),
    `map ${field.name} in ${mapper}`,
  );
  for (const query of draft
    .files(`${postgresOf(x)}/${x.folder}/queries`)
    .filter((file) => new RegExp(`\\b${x.R}Result\\b|\\bSearch${x.Many}Result\\b`).test(draft.read(file)))) {
    draft.change(
      query,
      (text) => addToSelect(text, `${field.name}: ${x.many}Table.${field.name}`),
      `select ${field.name} in ${query}`,
    );
  }
}
