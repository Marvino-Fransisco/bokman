import { pascal, camel } from "../../linter/place";
import type { Draft } from "./draft";
import { applicationOf, databaseKit, entityFile, errorFile, repositoryContract, type Names } from "./names";
import { queryFile } from "./postgres";
import { relativeImport } from "./source";
import type { Dependency, Operation } from "./wire";

const CLOCK = "@/shared-kernel/application/contracts/outbound/clock";
const QUERY = "@/shared-kernel/application/contracts/outbound/query";
const EXCEPTION = "@/shared-kernel/domain/errors/error-exception";
const words = (name: string) => name.replaceAll("-", " ");

export function notFound(draft: Draft, x: Names): void {
  addError(
    draft,
    errorFile(x),
    "notFound",
    "NotFound",
    `${x.M === x.R ? x.M : `${x.M}.${x.R}`}.NotFound`,
    `The ${words(x.root)} was not found.`,
  );
}

const storeOf = (x: Names) => (x.many === x.r ? `${x.r}Repository` : x.many);

export function addError(
  draft: Draft,
  file: string,
  key: string,
  category: string,
  code: string,
  message: string,
): void {
  if (!draft.exists(file)) {
    const catalog = pascal(file.split("/").at(-1)!.replace(/\.ts$/, ""));
    draft.create(
      file,
      `import { defineError } from "@/shared-kernel/domain/errors/error-definition";\n\nexport const ${catalog} = {\n  ${key}: defineError("${category}", "${code}", "${message}"),\n};\n`,
    );
    return;
  }
  draft.change(
    file,
    (text) => {
      if (new RegExp(`\\b${key}\\s*:`).test(text)) return text;
      return /export const \w+ = \{/.test(text)
        ? text.replace(
            /(export const \w+ = \{)/,
            (start) => `${start}\n  ${key}: defineError("${category}", "${code}", "${message}"),`,
          )
        : undefined;
    },
    `add ${key} to ${file}`,
  );
}

const requestType = (draft: Draft, x: Names, name: string, fields: string): [string, string] => {
  const file = `${applicationOf(x)}/dtos/request/${name}.request.ts`;
  draft.create(file, `export type ${pascal(name)}Request = {${fields}};\n`);
  return [`${pascal(name)}Request`, file];
};

export const repositoryOf = (x: Names): Dependency => ({
  kind: "repository",
  type: `${x.R}Repository`,
  contract: repositoryContract(x),
  adapter: `${x.base}/infrastructure/postgresql/${x.folder}/repositories/${x.root}-repository.ts`,
});

const ownerMember = (owned: boolean) => (owned ? "  readonly ownerId: string;\n" : "");

export function createOperation(draft: Draft, x: Names, owned = false): Operation {
  const name = `create-${x.root}`;
  const handler = `${applicationOf(x)}/commands/${name}.handler.ts`;
  const request = requestType(draft, x, name, owned ? `\n${ownerMember(owned)}` : "");
  const response: [string, string] = [`Create${x.R}Response`, `${applicationOf(x)}/dtos/response/${name}.response.ts`];
  draft.create(response[1], `export type Create${x.R}Response = {\n  readonly id: string;\n};\n`);
  draft.create(
    handler,
    `import type { Clock } from "${CLOCK}";
import type { ${x.R}Repository } from "${relativeImport(handler, repositoryContract(x))}";
import { create${x.R} } from "${relativeImport(handler, entityFile(x))}";
import type { Create${x.R}Request } from "../dtos/request/${name}.request";
import type { Create${x.R}Response } from "../dtos/response/${name}.response";

export function createCreate${x.R}Handler(${storeOf(x)}: ${x.R}Repository, clock: Clock) {
  return {
    async handleAsync(request: Create${x.R}Request, signal?: AbortSignal): Promise<Create${x.R}Response> {
      const ${x.r} = create${x.R}(crypto.randomUUID(), ${owned ? "request.ownerId, " : ""}clock.now());
      await ${storeOf(x)}.addAsync(${x.r}, signal);
      return { id: ${x.r}.id };
    },
  };
}
`,
  );
  return { name: `create${x.R}`, handler, request, response, dependencies: [repositoryOf(x), { kind: "clock" }] };
}

export function changeOperation(draft: Draft, x: Names, name: string, change: string, owned = false): Operation {
  const handler = `${applicationOf(x)}/commands/${name}.handler.ts`;
  const removes = change === "";
  const request = requestType(draft, x, name, `\n  readonly id: string;\n${ownerMember(owned)}`);
  notFound(draft, x);
  draft.create(
    handler,
    `${removes ? "" : `import type { Clock } from "${CLOCK}";\n`}import { ErrorException } from "${EXCEPTION}";
import { ${x.R}Error } from "${relativeImport(handler, errorFile(x))}";
import type { ${x.R}Repository } from "${relativeImport(handler, repositoryContract(x))}";
${removes ? "" : `import { ${change} } from "${relativeImport(handler, entityFile(x))}";\n`}import type { ${pascal(name)}Request } from "../dtos/request/${name}.request";

export function create${pascal(name)}Handler(${storeOf(x)}: ${x.R}Repository${removes ? "" : ", clock: Clock"}) {
  return {
    async handleAsync(request: ${pascal(name)}Request, signal?: AbortSignal): Promise<void> {
      const ${x.r} = await ${storeOf(x)}.getByIdAsync(request.id, signal);
      if (${owned ? `${x.r}?.ownerId !== request.ownerId` : `!${x.r}`}) {
        throw new ErrorException(${x.R}Error.notFound);
      }
      await ${storeOf(x)}.${removes ? `removeAsync(${x.r}, signal)` : `saveAsync(${change}(${x.r}, clock.now()), signal)`};
    },
  };
}
`,
  );
  return {
    name: camel(name),
    handler,
    request,
    dependencies: [repositoryOf(x), ...(removes ? [] : [{ kind: "clock" } as const])],
  };
}

export function readModel(draft: Draft, x: Names): void {
  const application = applicationOf(x);
  const result = `${application}/dtos/result/${x.root}.result.ts`;
  const response = `${application}/dtos/response/${x.root}.response.ts`;
  const mapper = `${application}/mappers/${x.root}.mapper.ts`;
  if (draft.exists(result) && draft.exists(response) && draft.exists(mapper)) return;
  draft.create(result, `export type ${x.R}Result = {\n  readonly id: string;\n};\n`);
  draft.create(response, `export type ${x.R}Response = {\n  readonly id: string;\n};\n`);
  const mapping = `export function to${x.R}Response(result: ${x.R}Result): ${x.R}Response {\n  return { id: result.id };\n}\n`;
  const imports = `import type { ${x.R}Response } from "../dtos/response/${x.root}.response";\nimport type { ${x.R}Result } from "../dtos/result/${x.root}.result";\n`;
  draft.set(
    mapper,
    draft.exists(mapper) ? `${imports}${draft.read(mapper).trimEnd()}\n\n${mapping}` : `${imports}\n${mapping}`,
  );
}

function queryDependency(
  x: Names,
  name: string,
  input: [string, string],
  output: [string, string],
  optional: boolean,
): Dependency {
  return {
    kind: "query",
    factory: `create${pascal(name)}Query`,
    type: `Query<${input[0]}, ${output[0]}${optional ? " | undefined" : ""}>`,
    imports: [["Query", QUERY], input, output],
    adapter: queryFile(x, name),
  };
}

function fileModel(draft: Draft, x: Names, name: string, response: [string, string]): void {
  const mapper = `${applicationOf(x)}/mappers/${x.root}.mapper.ts`;
  draft.create(
    response[1],
    `export type ${response[0]} = {\n  readonly content: Blob;\n  readonly name: string;\n  readonly type: string;\n};\n`,
  );
  draft.set(
    mapper,
    `import type { ${response[0]} } from "../dtos/response/${name}.response";\n${draft.read(mapper).trimEnd()}\n\nexport function to${response[0]}(result: ${x.R}Result): ${response[0]} {\n  return {\n    content: new Blob([JSON.stringify(result)]),\n    name: \`\${result.id}.json\`,\n    type: "application/json",\n  };\n}\n`,
  );
  draft.next.push(`write the real content, name and type of the file in to${response[0]} of ${mapper}`);
}

export function readOperation(draft: Draft, x: Names, name: string, file = false, owned = false): Operation {
  const application = applicationOf(x);
  const handler = `${application}/queries/${name}.handler.ts`;
  const N = pascal(name);
  const n = camel(name);
  const request = requestType(draft, x, name, `\n  readonly id: string;\n${ownerMember(owned)}`);
  const criteria: [string, string] = [`${N}Criteria`, `${application}/dtos/query/${name}.criteria.ts`];
  const result: [string, string] = [`${x.R}Result`, `${application}/dtos/result/${x.root}.result.ts`];
  const response: [string, string] = file
    ? [`${N}Response`, `${application}/dtos/response/${name}.response.ts`]
    : [`${x.R}Response`, `${application}/dtos/response/${x.root}.response.ts`];
  readModel(draft, x);
  if (file) fileModel(draft, x, name, response);
  notFound(draft, x);
  draft.create(criteria[1], `export type ${N}Criteria = {\n  readonly id: string;\n${ownerMember(owned)}};\n`);
  draft.create(
    handler,
    `import type { Query } from "${QUERY}";
import { ErrorException } from "${EXCEPTION}";
import { ${x.R}Error } from "${relativeImport(handler, errorFile(x))}";
import type { ${N}Criteria } from "../dtos/query/${name}.criteria";
import type { ${N}Request } from "../dtos/request/${name}.request";
import type { ${response[0]} } from "${relativeImport(handler, response[1])}";
import type { ${x.R}Result } from "../dtos/result/${x.root}.result";
import { to${response[0]} } from "../mappers/${x.root}.mapper";

export function create${N}Handler(${n}: Query<${N}Criteria, ${x.R}Result | undefined>) {
  return {
    async handleAsync(request: ${N}Request, signal?: AbortSignal): Promise<${response[0]}> {
      const result = await ${n}.executeAsync({ id: request.id${owned ? ", ownerId: request.ownerId" : ""} }, signal);
      if (!result) {
        throw new ErrorException(${x.R}Error.notFound);
      }
      return to${response[0]}(result);
    },
  };
}
`,
  );
  database(
    draft,
    x,
    name,
    `Query<${N}Criteria, ${x.R}Result | undefined>`,
    [criteria, result],
    owned ? "and, eq" : "eq",
    owned ? "{ id, ownerId }" : `{ id }`,
    (
      connection,
      select,
    ) => `const [${x.r}] = await ${connection}.select(${select}).from(${x.many}Table).where(${owned ? `and(eq(${x.many}Table.id, id), eq(${x.many}Table.ownerId, ownerId))` : `eq(${x.many}Table.id, id)`});
      return ${x.r};`,
  );
  return { name: n, handler, request, response, dependencies: [queryDependency(x, name, criteria, result, true)] };
}

export function searchOperation(draft: Draft, x: Names, name: string, owned = false): Operation {
  const application = applicationOf(x);
  const handler = `${application}/queries/${name}.handler.ts`;
  const constants = `${application}/constants/page-size.ts`;
  const N = pascal(name);
  const n = camel(name);
  const request = requestType(
    draft,
    x,
    name,
    `\n  readonly page?: number | undefined;\n  readonly pageSize?: number | undefined;\n${ownerMember(owned)}`,
  );
  const criteria: [string, string] = [`${N}Criteria`, `${application}/dtos/query/${name}.criteria.ts`];
  const result: [string, string] = [`${N}Result`, `${application}/dtos/result/${name}.result.ts`];
  const response: [string, string] = [`${N}Response`, `${application}/dtos/response/${name}.response.ts`];
  readModel(draft, x);
  if (!draft.exists(constants))
    draft.create(constants, "export const DEFAULT_PAGE_SIZE = 20;\nexport const MAX_PAGE_SIZE = 100;\n");
  draft.create(
    criteria[1],
    `export type ${N}Criteria = {\n${ownerMember(owned)}  readonly offset: number;\n  readonly limit: number;\n};\n`,
  );
  draft.create(
    result[1],
    `import type { ${x.R}Result } from "./${x.root}.result";\n\nexport type ${N}Result = {\n  readonly items: readonly ${x.R}Result[];\n  readonly total: number;\n};\n`,
  );
  draft.create(
    response[1],
    `import type { ${x.R}Response } from "./${x.root}.response";\n\nexport type ${N}Response = {\n  readonly items: readonly ${x.R}Response[];\n  readonly total: number;\n  readonly page: number;\n  readonly pageSize: number;\n};\n`,
  );
  draft.create(
    `${application}/mappers/${name}.mapper.ts`,
    `import type { ${N}Response } from "../dtos/response/${name}.response";
import type { ${N}Result } from "../dtos/result/${name}.result";
import { to${x.R}Response } from "./${x.root}.mapper";

export function to${N}Response(result: ${N}Result, page: number, pageSize: number): ${N}Response {
  return { items: result.items.map((item) => to${x.R}Response(item)), total: result.total, page, pageSize };
}
`,
  );
  draft.create(
    handler,
    `import type { Query } from "${QUERY}";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../constants/page-size";
import type { ${N}Criteria } from "../dtos/query/${name}.criteria";
import type { ${N}Request } from "../dtos/request/${name}.request";
import type { ${N}Response } from "../dtos/response/${name}.response";
import type { ${N}Result } from "../dtos/result/${name}.result";
import { to${N}Response } from "../mappers/${name}.mapper";

export function create${N}Handler(${n}: Query<${N}Criteria, ${N}Result>) {
  return {
    async handleAsync(request: ${N}Request, signal?: AbortSignal): Promise<${N}Response> {
      const page = Math.max(request.page ?? 1, 1);
      const pageSize = Math.min(Math.max(request.pageSize ?? DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE);
      const result = await ${n}.executeAsync({ ${owned ? "ownerId: request.ownerId, " : ""}offset: (page - 1) * pageSize, limit: pageSize }, signal);
      return to${N}Response(result, page, pageSize);
    },
  };
}
`,
  );
  database(
    draft,
    x,
    name,
    `Query<${N}Criteria, ${N}Result>`,
    [criteria, result],
    owned ? "asc, desc, eq" : "asc, desc",
    owned ? "{ ownerId, offset, limit }" : "{ offset, limit }",
    (connection, select) => {
      const mine = owned ? `eq(${x.many}Table.ownerId, ownerId)` : "";
      return `const items = await ${connection}.select(${select}).from(${x.many}Table)${mine ? `.where(${mine})` : ""}.orderBy(desc(${x.many}Table.createdAt), asc(${x.many}Table.id)).limit(limit).offset(offset);
      return { items, total: await ${connection}.$count(${x.many}Table${mine ? `, ${mine}` : ""}) };`;
    },
  );
  return { name: n, handler, request, response, dependencies: [queryDependency(x, name, criteria, result, false)] };
}

function selection(draft: Draft, x: Names): string {
  const fields = [
    ...draft.read(`${applicationOf(x)}/dtos/result/${x.root}.result.ts`).matchAll(/readonly (\w+):/g),
  ].map((match) => match[1]!);
  return `{ ${fields.map((field) => `${field}: ${x.many}Table.${field}`).join(", ")} }`;
}

function database(
  draft: Draft,
  x: Names,
  name: string,
  type: string,
  types: [string, string][],
  operators: string,
  input: string,
  body: (connection: string, select: string) => string,
): void {
  const kit = databaseKit(draft);
  const file = queryFile(x, name);
  if (!kit || !draft.exists(`${x.base}/infrastructure/postgresql/${x.folder}/configurations/${x.root}.schema.ts`)) {
    draft.next.push(`implement create${pascal(name)}Query: ${type} in ${draft.at(file)}`);
    return;
  }
  draft.create(
    file,
    `import { ${operators} } from "drizzle-orm";
import type { Database } from "${kit.database}";
import { getConnection } from "${kit.connection}";
import type { Query } from "${QUERY}";
${types.map(([item, from]) => `import type { ${item} } from "${relativeImport(file, from)}";`).join("\n")}
import { ${x.many}Table } from "../configurations/${x.root}.schema";

export function create${pascal(name)}Query(db: Database): ${type} {
  return {
    async executeAsync(${input}) {
      ${body("getConnection(db)", selection(draft, x))}
    },
  };
}
`,
  );
}
