import { camel, kebab, pascal, plural } from "../../linter/place";
import { UsageError } from "../shared/context";
import { Draft } from "./draft";
import { addController, addEndpoint, addPermission } from "./endpoint";
import { addField, parseField } from "./fields";
import { codeOf, databaseKit, entityFile, errorFile, namesOf, repositoryContract, type Names } from "./names";
import { addError, changeOperation, createOperation, readOperation, searchOperation } from "./operations";
import { addPersistence, repositoryFile, repositoryMethod, type RepositoryMethod } from "./postgres";
import { addInterfaceMember, addReturnedProperty, hasMember } from "./source";
import { wireOperation, type Operation } from "./wire";

export type ScaffoldOptions = {
  target: string;
  kind: string;
  name: string;
  module?: string;
  aggregate?: string;
  aggregates?: string;
  provider?: string;
  apiVersion?: string;
  entity?: string;
  type?: string;
  fields?: string;
  controller?: string;
  contract?: string;
  crud?: boolean;
  http?: boolean;
  permission?: boolean;
  paged?: boolean;
  raw?: string;
  file?: boolean;
  owned?: boolean;
  dryRun: boolean;
};

type Item = Names & { name: string; N: string; n: string };
type Output = { files: Record<string, string>; next: string[] };

const NAME = /^[a-zA-Z][a-zA-Z0-9-]*$/;
const lower = (text: string) => text.slice(0, 1).toLowerCase() + text.slice(1);
const words = (text: string) => text.replaceAll("-", " ");

const failing = (subject: string, name: string) => `import { describe, expect, test } from "bun:test";

describe("${subject}", () => {
  test("${name}", () => {
    expect.unreachable("Write this test");
  });
});
`;

const isOwned = (draft: Draft, x: Item) => /\breadonly ownerId\b/.test(draft.read(entityFile(x)));

function aggregate(draft: Draft, x: Item, options: ScaffoldOptions): void {
  const crud = options.crud ?? false;
  const owned = options.owned ?? false;
  if (crud && !options.fields)
    throw new UsageError('--crud needs --fields, such as --fields "title:string,note:string?"');
  if (options.http && !crud) throw new UsageError("--http on an aggregate needs --crud");
  const methods: RepositoryMethod[] = [
    "getByIdAsync",
    "addAsync",
    "saveAsync",
    ...(crud ? ["removeAsync" as const] : []),
  ];
  const signature = (method: RepositoryMethod) =>
    method === "getByIdAsync"
      ? `getByIdAsync(id: string, signal?: AbortSignal): Promise<${x.R} | undefined>;`
      : `${method}(${x.r}: ${x.R}, signal?: AbortSignal): Promise<void>;`;
  const update = crud
    ? `\nexport function update${x.R}(${x.r}: ${x.R}, now: Date): ${x.R} {\n  return { ...${x.r}, updatedAt: now };\n}\n`
    : "";
  draft.create(
    errorFile(x),
    `import { defineError } from "@/shared-kernel/domain/errors/error-definition";\n\nexport const ${x.R}Error = {\n  notFound: defineError("NotFound", "${codeOf(x)}.NotFound", "The ${words(x.root)} was not found."),\n};\n`,
  );
  draft.create(
    entityFile(x),
    `import type { BaseEntity } from "@/shared-kernel/domain/entities/base-entity";

export type ${x.R} = BaseEntity & {${owned ? "\n  readonly ownerId: string;\n" : ""}};

export function create${x.R}(id: string, ${owned ? "ownerId: string, " : ""}now: Date): ${x.R} {
  return { id, ${owned ? "ownerId, " : ""}createdAt: now, updatedAt: now, deletedAt: null };
}
${update}`,
  );
  draft.create(
    repositoryContract(x),
    `import type { ${x.R} } from "./${x.root}.entity";\n\nexport interface ${x.R}Repository {\n  ${methods.map(signature).join("\n  ")}\n}\n`,
  );
  const kit = databaseKit(draft);
  if (kit) addPersistence(draft, x, kit, methods, "", owned);
  else draft.next.push(`implement ${x.R}Repository with the create-infrastructure skill`);
  if (crud) operations(draft, x, options, owned);
  const fields = (options.fields ?? "")
    .split(",")
    .filter((item) => item.trim())
    .map((item) => parseField(draft, x, item));
  fields.forEach((field) => addField(draft, x, field));
  const simple = crud && fields.every((field) => !field.valueObject || field.optional);
  draft.create(`tests/${x.module}/domain/${x.root}.test.ts`, failing(words(x.root), "is created with valid values"));
  if (crud)
    draft.create(
      `tests/${x.module}/application/${x.folder}.test.ts`,
      simple
        ? crudTest(
            x,
            fields.filter((field) => !field.optional).map((field) => `${field.name}: ${field.primitive.sample}`),
            owned,
          )
        : failing(x.folder, "creates, updates and deletes"),
    );
}

function operations(draft: Draft, x: Item, options: ScaffoldOptions, owned: boolean): void {
  const get = `get-${x.root}`;
  const search = `search-${x.folder}`;
  const all: [string, Operation, boolean, boolean][] = [
    [`create-${x.root}`, createOperation(draft, x, owned), false, false],
    [`update-${x.root}`, changeOperation(draft, x, `update-${x.root}`, `update${x.R}`, owned), false, false],
    [`delete-${x.root}`, changeOperation(draft, x, `delete-${x.root}`, "", owned), false, false],
    [get, readOperation(draft, x, get, false, owned), true, false],
    [search, searchOperation(draft, x, search, owned), true, true],
  ];
  for (const [operation, wired, reads, paged] of all) {
    wireOperation(draft, x, wired, options.contract);
    if (options.http)
      addEndpoint(draft, x, { operation, reads, paged, responds: wired.response !== undefined, owned }, options);
  }
  if (options.permission) addPermission(draft, x);
}

function crudTest(x: Item, values: string[], owned: boolean): string {
  const input = values.join(", ");
  const mine = owned ? ['ownerId: "owner"'] : [];
  const sent = (...parts: string[]) => parts.filter(Boolean).join(", ");
  const stranger = owned
    ? `

  test("another owner cannot change or delete it", async () => {
    const stored = new Map<string, ${x.R}>();
    const repository = createRepository(stored);

    const { id } = await createCreate${x.R}Handler(repository, { now: () => created }).handleAsync({ ${sent(...mine, input)} });
    const update = createUpdate${x.R}Handler(repository, { now: () => updated });
    await expect(update.handleAsync({ ${sent("id", 'ownerId: "other"', input)} })).rejects.toThrow("${codeOf(x)}.NotFound");
    await expect(createDelete${x.R}Handler(repository).handleAsync({ id, ownerId: "other" })).rejects.toThrow("${codeOf(x)}.NotFound");
    expect(stored.get(id)).toMatchObject({ ownerId: "owner", updatedAt: created });
  });`
    : "";
  const application = `@/modules/${x.module}/application/${x.folder}/commands`;
  return `import { describe, expect, test } from "bun:test";
import { createCreate${x.R}Handler } from "${application}/create-${x.root}.handler";
import { createDelete${x.R}Handler } from "${application}/delete-${x.root}.handler";
import { createUpdate${x.R}Handler } from "${application}/update-${x.root}.handler";
import type { ${x.R} } from "@/modules/${x.module}/domain/${x.folder}/${x.root}.entity";
import type { ${x.R}Repository } from "@/modules/${x.module}/domain/${x.folder}/${x.root}-repository";

const created = new Date("2026-01-01T00:00:00Z");
const updated = new Date("2026-01-02T00:00:00Z");

function createRepository(stored: Map<string, ${x.R}>): ${x.R}Repository {
  const writeAsync = async (${x.r}: ${x.R}) => {
    stored.set(${x.r}.id, ${x.r});
  };
  return {
    getByIdAsync: async (id) => stored.get(id),
    addAsync: writeAsync,
    saveAsync: writeAsync,
    removeAsync: async (${x.r}) => {
      stored.delete(${x.r}.id);
    },
  };
}

describe("${words(x.folder)}", () => {
  test("are created, updated and deleted", async () => {
    const stored = new Map<string, ${x.R}>();
    const repository = createRepository(stored);

    const { id } = await createCreate${x.R}Handler(repository, { now: () => created }).handleAsync({ ${sent(...mine, input)} });
    expect(stored.get(id)).toMatchObject({ ${sent(...mine, input, "updatedAt: created")} });
    await createUpdate${x.R}Handler(repository, { now: () => updated }).handleAsync({ ${sent("id", ...mine, input)} });
    expect(stored.get(id)).toMatchObject({ createdAt: created, updatedAt: updated });
    await createDelete${x.R}Handler(repository).handleAsync({ ${sent("id", ...mine)} });
    expect(stored.size).toBe(0);
  });${stranger}

  test("an unknown ${words(x.root)} is refused", async () => {
    const remove = createDelete${x.R}Handler(createRepository(new Map()));
    await expect(remove.handleAsync({ ${sent('id: "missing"', ...mine)} })).rejects.toThrow("${codeOf(x)}.NotFound");
  });
});
`;
}

function command(draft: Draft, x: Item, options: ScaffoldOptions): void {
  if (x.name === `create-${x.root}`)
    throw new UsageError(`A command that creates the root comes with bokman add aggregate ${x.root} --crud`);
  const entity = entityFile(x);
  if (new RegExp(`function ${x.n}\\b`).test(draft.read(entity)))
    throw new UsageError(`${entity} already has ${x.n}; nothing was changed`);
  const owned = isOwned(draft, x);
  const operation = changeOperation(draft, x, x.name, x.n, owned);
  draft.set(
    entity,
    `${draft.read(entity).trimEnd()}\n\nexport function ${x.n}(${x.r}: ${x.R}, now: Date): ${x.R} {\n  return { ...${x.r}, updatedAt: now };\n}\n`,
  );
  if (!hasMember(draft.read(repositoryContract(x)), "saveAsync")) {
    draft.change(
      repositoryContract(x),
      (text) =>
        addInterfaceMember(text, `${x.R}Repository`, `saveAsync(${x.r}: ${x.R}, signal?: AbortSignal): Promise<void>;`),
      `add saveAsync to ${x.R}Repository`,
    );
    draft.change(
      repositoryFile(x),
      (text) =>
        /\beq\b/.test(text) && text.includes(`${x.many}Table`)
          ? addReturnedProperty(text, `create${x.R}Repository`, repositoryMethod(x, "saveAsync"))
          : undefined,
      `implement saveAsync of ${x.R}Repository`,
    );
    const fakes = draft
      .files("tests")
      .filter((file) => draft.read(file).includes("addAsync") && draft.read(file).includes(x.R));
    fakes.forEach((file) => draft.next.push(`add saveAsync to the repository in ${draft.at(file)}`));
  }
  draft.create(`tests/${x.module}/domain/${x.name}.test.ts`, failing(words(x.name), `changes the ${words(x.root)}`));
  draft.next.push(`write the rule and the change in ${x.n} of ${entity}`);
  publish(draft, x, operation, false, options, owned);
}

function query(draft: Draft, x: Item, options: ScaffoldOptions): void {
  const owned = isOwned(draft, x);
  const operation = options.paged
    ? searchOperation(draft, x, x.name, owned)
    : readOperation(draft, x, x.name, options.file ?? false, owned);
  draft.create(
    `tests/${x.module}/application/${x.name}.handler.test.ts`,
    failing(words(x.name), options.paged ? `returns a page of ${words(x.folder)}` : `returns the ${words(x.root)}`),
  );
  publish(draft, x, operation, true, options, owned);
}

function publish(
  draft: Draft,
  x: Item,
  operation: Operation,
  reads: boolean,
  options: ScaffoldOptions,
  owned: boolean,
): void {
  wireOperation(draft, x, operation, options.contract);
  if (options.http)
    addEndpoint(
      draft,
      x,
      {
        operation: x.name,
        reads,
        paged: reads && (options.paged ?? false),
        responds: operation.response !== undefined,
        owned,
        ...(options.file ? { file: true } : {}),
        ...(options.raw === undefined ? {} : { raw: options.raw }),
      },
      options,
    );
  else if (options.permission) addPermission(draft, x);
}

function field(draft: Draft, x: Item, options: ScaffoldOptions): void {
  if (!options.type) throw new UsageError('bokman add field needs --type, such as --type string or --type "date?"');
  addField(draft, x, parseField(draft, x, `${options.name}:${options.type}`), options.entity && kebab(options.entity));
}

function entity(x: Item): Output {
  return {
    files: {
      [`${x.base}/domain/${x.folder}/entities/${x.name}.entity.ts`]: `import type { BaseEntity } from "@/shared-kernel/domain/entities/base-entity";

export type ${x.N} = BaseEntity & {
  readonly ${x.r}Id: string;
};

export function create${x.N}(id: string, ${x.r}Id: string, now: Date): ${x.N} {
  return { id, ${x.r}Id, createdAt: now, updatedAt: now, deletedAt: null };
}
`,
    },
    next: [
      `hold the children in ${x.R} and change them only through functions of ${entityFile(x)}`,
      `map the table in ${x.base}/infrastructure/postgresql/${x.folder}/configurations/${x.name}.schema.ts and load it with the root`,
    ],
  };
}

function valueObject(draft: Draft, x: Item, shared: boolean): Output {
  const folder = `${x.base}/domain/${shared ? "shared" : x.folder}`;
  const owner = shared ? x.N : x.R;
  const code = owner === x.M ? x.M : `${x.M}.${owner}`;
  const errors = `${folder}/errors/${shared ? x.name : x.root}.error.ts`;
  const value = `${folder}/value-objects/${x.name}.ts`;
  const key = shared ? "invalid" : `invalid${x.N}`;
  const message = `The ${x.name.replaceAll("-", " ")} is invalid.`;
  if (!shared) addError(draft, errors, key, "Validation", `${code}.${pascal(kebab(key))}`, message);
  return {
    files: {
      ...(shared
        ? {
            [errors]: `import { defineError } from "@/shared-kernel/domain/errors/error-definition";\n\nexport const ${owner}Error = {\n  ${key}: defineError("Validation", "${code}.Invalid", "${message}"),\n};\n`,
          }
        : {}),
      [value]: `import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { ${owner}Error } from "../errors/${shared ? x.name : x.root}.error";

export type ${x.N} = string & { readonly __brand: "${x.N}" };

export function create${x.N}(value: string): ${x.N} {
  const normalized = value.trim();
  if (normalized.length === 0) {
    throw new ErrorException(${owner}Error.${key});
  }
  return normalized as ${x.N};
}
`,
      [`tests/${x.module}/domain/${x.name}.test.ts`]: failing(x.name.replaceAll("-", " "), "rejects an invalid value"),
    },
    next: [`replace the placeholder check in ${value} with the real rule`],
  };
}

function domainService(x: Item, roots: string[]): Output {
  if (roots.length < 2)
    throw new UsageError("A domain service works on at least two roots: --aggregates invoice,payment");
  const names = roots.map((root) => ({ root, R: pascal(root), r: lower(pascal(root)), folder: plural(root, {}) }));
  return {
    files: {
      [`${x.base}/domain/services/${x.name}.ts`]: `${names.map((item) => `import type { ${item.R} } from "../${item.folder}/${item.root}.entity";`).join("\n")}

export function ${x.n}(${names.map((item) => `${item.r}: ${item.R}`).join(", ")}): readonly [${names.map((item) => item.R).join(", ")}] {
  return [${names.map((item) => item.r).join(", ")}];
}
`,
      [`tests/${x.module}/domain/${x.name}.test.ts`]: failing(
        x.name.replaceAll("-", " "),
        "applies the rule to both roots",
      ),
    },
    next: [`write the rule in ${x.base}/domain/services/${x.name}.ts; load and save the roots in the command handler`],
  };
}

function worker(x: Item): Output {
  return {
    files: {
      [`${x.base}/api/workers/${x.name}.worker.ts`]: `import { setTimeout } from "node:timers/promises";

export function create${x.N}Worker(work: (signal: AbortSignal) => Promise<unknown>, intervalMs: number) {
  return {
    async runAsync(signal: AbortSignal): Promise<void> {
      while (!signal.aborted) {
        try {
          await work(signal);
        } catch (error) {
          console.error("${x.N} worker failed", error);
        }
        await setTimeout(intervalMs, undefined, { signal }).catch(() => undefined);
      }
    },
  };
}
`,
      [`tests/${x.module}/api/workers/${x.name}.worker.test.ts`]: failing(
        `${x.name.replaceAll("-", " ")} worker`,
        "runs until it is stopped",
      ),
    },
    next: [
      `start it in a host: create${x.N}Worker((signal) => ${lower(x.M)}.<method>Async(signal), intervalMs).runAsync(signal)`,
    ],
  };
}

function wire(x: Item, options: ScaffoldOptions, direction: "request" | "response"): Output {
  const version = options.apiVersion ?? "1";
  if (!options.provider || !NAME.test(options.provider) || !/^[1-9]\d*$/.test(version))
    throw new UsageError(
      `Use: bokman add external-${direction} <name> --module <module> --provider <provider> [--api-version 1]`,
    );
  const provider = kebab(options.provider);
  const type = `${pascal(provider)}${x.N}${pascal(direction)}`;
  return {
    files: {
      [`${x.base}/infrastructure/${provider}/v${version}/dtos/${direction}/${provider}-${x.name}.${direction}.ts`]: `export type ${type} = {\n  readonly id: string;\n};\n`,
    },
    next: [`describe the fields exactly as ${pascal(provider)} sends them, and map them in v${version}/mappers`],
  };
}

const TESTS: Record<string, (x: Item) => [string, string]> = {
  domain: (x) => [`tests/${x.module}/domain/${x.name}.test.ts`, "keeps its rules"],
  handler: (x) => [`tests/${x.module}/application/${x.name}.handler.test.ts`, "does what the request asks"],
  repository: (x) => [`tests/${x.module}/infrastructure/${x.name}-repository.test.ts`, "stores and loads the root"],
  query: (x) => [`tests/${x.module}/infrastructure/${x.name}.query.test.ts`, "reads the rows"],
  controller: (x) => [
    `tests/${x.module}/api/http/${x.name}.controller.test.ts`,
    "answers in the envelope and checks access",
  ],
  worker: (x) => [`tests/${x.module}/api/workers/${x.name}.worker.test.ts`, "runs until it is stopped"],
  integration: (x) => [`tests/${x.module}/integration/${x.name}.test.ts`, "works through the public API"],
  e2e: (x) => [`tests/e2e/${x.name}.test.ts`, "works across the hosts"],
};

const scenario = (folder: string) => `import http from "k6/http";
import { check } from "k6";

const PATH = "/api/${folder}";

export const options = {
  stages: [
    { duration: __ENV.RAMP_UP || "30s", target: Number(__ENV.VUS || 50) },
    { duration: __ENV.HOLD || "1m", target: Number(__ENV.VUS || 50) },
    { duration: __ENV.RAMP_DOWN || "30s", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<500"],
    http_req_failed: ["rate<0.01"],
  },
};

export default function () {
  const headers = __ENV.AUTH_TOKEN ? { Authorization: \`Bearer \${__ENV.AUTH_TOKEN}\` } : {};
  const response = http.get(\`\${__ENV.BASE_URL}\${PATH}\`, { headers });
  check(response, { "status is 200": (result) => result.status === 200 });
}
`;

function addTest(draft: Draft, kind: string, x: Item): void {
  if (kind === "perf") {
    const file = `tests/performance/${x.name}.js`;
    draft.create(file, scenario(x.folder));
    draft.next.push(
      `set PATH and the thresholds in ${file}, start the API, then: bokman test perf ${x.name} --base-url http://localhost:3000`,
    );
    return;
  }
  const build = TESTS[kind];
  if (!build)
    throw new UsageError(`Use: bokman add test <${Object.keys(TESTS).join(" | ")} | perf> <name> --module <module>`);
  const [file, name] = build(x);
  draft.create(file, failing(words(x.name), name));
  draft.next.push("write the test; the testing skill says what belongs in it");
}

function files(draft: Draft, options: ScaffoldOptions, x: Item): void {
  const build = (): Output => {
    switch (options.kind) {
      case "entity":
        return entity(x);
      case "value-object":
        return valueObject(draft, x, !options.aggregate);
      case "domain-service":
        return domainService(x, (options.aggregates ?? "").split(",").filter(Boolean).map(kebab));
      case "worker":
        return worker(x);
      case "external-request":
        return wire(x, options, "request");
      case "external-response":
        return wire(x, options, "response");
      default:
        throw new UsageError(`'${options.kind}' cannot be added; see bokman --help`);
    }
  };
  const output = build();
  Object.entries(output.files).forEach(([file, text]) => draft.create(file, text));
  draft.next.push(...output.next);
  if (options.kind === "entity")
    (options.fields ?? "")
      .split(",")
      .filter((item) => item.trim())
      .forEach((item) => addField(draft, x, parseField(draft, x, item), x.name));
}

export function scaffold(options: ScaffoldOptions): number {
  const [kind, testKind] = options.kind.split(":") as [string, string?];
  const end = kind === "test" && (testKind === "e2e" || testKind === "perf");
  if (!NAME.test(options.name) || (!end && (!options.module || !NAME.test(options.module))))
    throw new UsageError(`Use: bokman add ${kind} <name> --module <module>`);
  if (/^(entity|command|query|field)$/.test(kind) && !options.aggregate)
    throw new UsageError(`bokman add ${kind} needs --aggregate <root>`);
  if (options.aggregate && !NAME.test(options.aggregate))
    throw new UsageError("--aggregate takes the root, such as invoice");
  const replies = options.raw !== undefined || options.file === true;
  if (replies && (!/^(command|query)$/.test(kind) || !options.http))
    throw new UsageError("--raw and --file belong to a command or query with --http");
  if (options.raw !== undefined && (options.file || options.raw.trim() === ""))
    throw new UsageError(
      '--raw names who dictates the reply, such as --raw "Midtrans payment notification", and excludes --file',
    );
  if (options.owned && kind !== "aggregate")
    throw new UsageError(
      "--owned belongs to bokman add aggregate; commands and queries of an owned root are scoped to the caller on their own",
    );
  if (options.file && (kind !== "query" || options.paged))
    throw new UsageError("--file belongs to a query that is not paged");
  const name = kebab(options.name);
  const x: Item = {
    ...namesOf(options.module ?? "", options.aggregate ?? options.name),
    name,
    N: pascal(name),
    n: camel(name),
  };
  const draft = new Draft(options.target, options.dryRun);
  if (!end && !draft.exists(x.base))
    throw new UsageError(
      `${draft.at(x.base)} does not exist; start with bokman add module ${x.module} --aggregate <root>`,
    );
  if (options.aggregate && !draft.exists(entityFile(x)))
    throw new UsageError(
      `${entityFile(x)} does not exist; start with bokman add aggregate ${x.root} --module ${x.module}`,
    );
  if (kind === "aggregate") aggregate(draft, x, options);
  else if (kind === "command") command(draft, x, options);
  else if (kind === "query") query(draft, x, options);
  else if (kind === "field") field(draft, x, options);
  else if (kind === "controller") addController(draft, x, name.replace(/-controller$/, ""), options.contract);
  else if (kind === "test") addTest(draft, testKind ?? "", x);
  else files(draft, options, x);
  return draft.commit(`${kind} ${name}`);
}
