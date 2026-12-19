import path from "node:path";
import { kebab, pascal, plural } from "../place";
import { UsageError } from "./context";
import { moduleFiles } from "./module";
import { Plan } from "./plan";

export type ScaffoldOptions = {
  target: string;
  kind: string;
  name: string;
  module?: string;
  aggregate?: string;
  aggregates?: string;
  provider?: string;
  apiVersion?: string;
  dryRun: boolean;
};

type Names = {
  module: string;
  M: string;
  name: string;
  N: string;
  n: string;
  root: string;
  R: string;
  r: string;
  folder: string;
  many: string;
  base: string;
};
type Output = { files: Record<string, string>; edits?: Record<string, (text: string) => string>; next: string[] };

const NAME = /^[a-zA-Z][a-zA-Z0-9-]*$/;
const lower = (text: string) => text.slice(0, 1).toLowerCase() + text.slice(1);

function namesOf(options: ScaffoldOptions): Names {
  const module = kebab(options.module ?? "");
  const name = kebab(options.name);
  const root = kebab(options.aggregate ?? options.name);
  const folder = plural(root, {});
  return {
    module,
    M: pascal(module),
    name,
    N: pascal(name),
    n: lower(pascal(name)),
    root,
    R: pascal(root),
    r: lower(pascal(root)),
    folder,
    many: lower(pascal(folder)),
    base: `modules/${module}`,
  };
}

const failing = (subject: string, name: string) => `import { describe, expect, test } from "bun:test";

describe("${subject}", () => {
  test("${name}", () => {
    expect.unreachable("Write this test");
  });
});
`;

function aggregate(x: Names): Output {
  const all = moduleFiles(x.module, x.root);
  const kept = Object.entries(all).filter(
    ([file]) =>
      !file.includes("/api/") && !file.endsWith(".module-definition.ts") && !file.endsWith(".handler.test.ts"),
  );
  return {
    files: Object.fromEntries(kept),
    next: [
      `implement ${x.R}Repository with the create-infrastructure skill`,
      ...publish(x, `create${x.R}`, `Create${x.R}Request`, `Create${x.R}Response`),
    ],
  };
}

function publish(x: Names, method: string, input: string, output: string): string[] {
  return [
    `add ${method}Async(request: ${input}, signal?: AbortSignal): Promise<${output}> to an interface in ${x.base}/api/public`,
    `add ${method}Async: (request, signal) => ${method}.handleAsync(request, signal) to ${x.base}/api/public/${x.module}.module.ts`,
    `compose ${method} where the module is composed`,
  ];
}

const repositoryOf = (x: Names) => `${x.base}/domain/${x.folder}/${x.root}-repository.ts`;
const entityOf = (x: Names) => `${x.base}/domain/${x.folder}/${x.root}.entity.ts`;
const errorOf = (x: Names) => `${x.base}/domain/${x.folder}/errors/${x.root}.error.ts`;

function withError(x: Names, key: string, category: string, message: string) {
  const owner = x.M === x.R ? x.M : `${x.M}.${x.R}`;
  return (text: string) =>
    new RegExp(`\\b${key}\\s*:`).test(text)
      ? text
      : text.replace(
          /(export const \w+ = \{)/,
          (start) => `${start}\n  ${key}: defineError("${category}", "${owner}.${pascal(kebab(key))}", "${message}"),`,
        );
}

function command(x: Names): Output {
  const application = `${x.base}/application/${x.folder}`;
  return {
    files: {
      [`${application}/dtos/request/${x.name}.request.ts`]: `export type ${x.N}Request = {
  readonly id: string;
};
`,
      [`${application}/commands/${x.name}.handler.ts`]: `import type { Clock } from "@/shared-kernel/application/contracts/outbound/clock";
import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { ${x.R}Error } from "../../../domain/${x.folder}/errors/${x.root}.error";
import type { ${x.R}Repository } from "../../../domain/${x.folder}/${x.root}-repository";
import { ${x.n} } from "../../../domain/${x.folder}/${x.root}.entity";
import type { ${x.N}Request } from "../dtos/request/${x.name}.request";

export function create${x.N}Handler(${x.many}: ${x.R}Repository, clock: Clock) {
  return {
    async handleAsync(request: ${x.N}Request, signal?: AbortSignal): Promise<void> {
      const ${x.r} = await ${x.many}.getByIdAsync(request.id, signal);
      if (!${x.r}) {
        throw new ErrorException(${x.R}Error.notFound);
      }
      await ${x.many}.saveAsync(${x.n}(${x.r}, clock.now()), signal);
    },
  };
}
`,
      [`tests/${x.module}/domain/${x.name}.test.ts`]: failing(x.name.replaceAll("-", " "), `changes the ${x.root}`),
    },
    edits: {
      [errorOf(x)]: withError(x, "notFound", "NotFound", `The ${x.root.replaceAll("-", " ")} was not found.`),
      [entityOf(x)]: (text) =>
        `${text.trimEnd()}\n\nexport function ${x.n}(${x.r}: ${x.R}, now: Date): ${x.R} {\n  return { ...${x.r}, updatedAt: now };\n}\n`,
      [repositoryOf(x)]: (text) =>
        /\bsaveAsync\(/.test(text)
          ? text
          : text.replace(/\n\}\s*$/, () => `\n  saveAsync(${x.r}: ${x.R}, signal?: AbortSignal): Promise<void>;\n}\n`),
    },
    next: [
      `write the rule and the change in ${x.n} of ${entityOf(x)}`,
      `implement saveAsync in the repository when it is new`,
      ...publish(x, x.n, `${x.N}Request`, "void"),
    ],
  };
}

function query(x: Names): Output {
  const application = `${x.base}/application/${x.folder}`;
  return {
    files: {
      [`${application}/dtos/request/${x.name}.request.ts`]: `export type ${x.N}Request = {
  readonly id: string;
};
`,
      [`${application}/dtos/query/${x.name}.criteria.ts`]: `export type ${x.N}Criteria = {
  readonly id: string;
};
`,
      [`${application}/dtos/result/${x.name}.result.ts`]: `export type ${x.N}Result = {
  readonly id: string;
};
`,
      [`${application}/dtos/response/${x.name}.response.ts`]: `export type ${x.N}Response = {
  readonly id: string;
};
`,
      [`${application}/mappers/${x.name}.mapper.ts`]: `import type { ${x.N}Response } from "../dtos/response/${x.name}.response";
import type { ${x.N}Result } from "../dtos/result/${x.name}.result";

export function to${x.N}Response(result: ${x.N}Result): ${x.N}Response {
  return { id: result.id };
}
`,
      [`${application}/queries/${x.name}.handler.ts`]: `import type { Query } from "@/shared-kernel/application/contracts/outbound/query";
import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { ${x.R}Error } from "../../../domain/${x.folder}/errors/${x.root}.error";
import type { ${x.N}Criteria } from "../dtos/query/${x.name}.criteria";
import type { ${x.N}Request } from "../dtos/request/${x.name}.request";
import type { ${x.N}Response } from "../dtos/response/${x.name}.response";
import type { ${x.N}Result } from "../dtos/result/${x.name}.result";
import { to${x.N}Response } from "../mappers/${x.name}.mapper";

export function create${x.N}Handler(${x.n}: Query<${x.N}Criteria, ${x.N}Result | undefined>) {
  return {
    async handleAsync(request: ${x.N}Request, signal?: AbortSignal): Promise<${x.N}Response> {
      const result = await ${x.n}.executeAsync({ id: request.id }, signal);
      if (!result) {
        throw new ErrorException(${x.R}Error.notFound);
      }
      return to${x.N}Response(result);
    },
  };
}
`,
      [`tests/${x.module}/application/${x.name}.handler.test.ts`]: failing(
        x.name.replaceAll("-", " "),
        `returns the ${x.root}`,
      ),
    },
    edits: { [errorOf(x)]: withError(x, "notFound", "NotFound", `The ${x.root.replaceAll("-", " ")} was not found.`) },
    next: [
      `implement create${x.N}Query(db): Query<${x.N}Criteria, ${x.N}Result | undefined> in ${x.base}/infrastructure/postgresql/${x.folder}/queries/${x.name}.query.ts`,
      ...publish(x, x.n, `${x.N}Request`, `${x.N}Response`),
    ],
  };
}

function entity(x: Names): Output {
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
      `hold the children in ${x.R} and change them only through functions of ${entityOf(x)}`,
      `map the table in ${x.base}/infrastructure/postgresql/${x.folder}/configurations/${x.name}.schema.ts and load it with the root`,
    ],
  };
}

function valueObject(x: Names, shared: boolean): Output {
  const folder = `${x.base}/domain/${shared ? "shared" : x.folder}`;
  const owner = shared ? x.N : x.R;
  const code = owner === x.M ? x.M : `${x.M}.${owner}`;
  const errors = `${folder}/errors/${shared ? x.name : x.root}.error.ts`;
  const value = `${folder}/value-objects/${x.name}.ts`;
  const key = shared ? "invalid" : `invalid${x.N}`;
  const message = `The ${x.name.replaceAll("-", " ")} is invalid.`;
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
    ...(shared ? {} : { edits: { [errors]: withError(x, key, "Validation", message) } }),
    next: [`replace the placeholder check in ${value} with the real rule`],
  };
}

function domainService(x: Names, roots: string[]): Output {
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

function worker(x: Names): Output {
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

function wire(x: Names, options: ScaffoldOptions, direction: "request" | "response"): Output {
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

function build(options: ScaffoldOptions, x: Names): Output {
  switch (options.kind) {
    case "aggregate":
      return aggregate(x);
    case "entity":
      return entity(x);
    case "value-object":
      return valueObject(x, !options.aggregate);
    case "domain-service":
      return domainService(x, (options.aggregates ?? "").split(",").filter(Boolean).map(kebab));
    case "command":
      return command(x);
    case "query":
      return query(x);
    case "worker":
      return worker(x);
    case "external-request":
      return wire(x, options, "request");
    case "external-response":
      return wire(x, options, "response");
    default:
      throw new UsageError(`'${options.kind}' cannot be added; see bokman --help`);
  }
}

export function scaffold(options: ScaffoldOptions): number {
  if (!NAME.test(options.name) || !options.module || !NAME.test(options.module))
    throw new UsageError(`Use: bokman add ${options.kind} <name> --module <module>`);
  const needsRoot = /^(entity|command|query)$/.test(options.kind);
  if (needsRoot && !options.aggregate) throw new UsageError(`bokman add ${options.kind} needs --aggregate <root>`);
  if (options.aggregate && !NAME.test(options.aggregate))
    throw new UsageError("--aggregate takes the root, such as invoice");
  const x = namesOf(options);
  const plan = new Plan(path.resolve(options.target), options.dryRun);
  if (!plan.exists(x.base))
    throw new UsageError(`${x.base} does not exist; start with bokman add module ${x.module} --aggregate <root>`);
  if (options.aggregate && !plan.exists(entityOf(x)))
    throw new UsageError(
      `${entityOf(x)} does not exist; start with bokman add aggregate ${x.root} --module ${x.module}`,
    );
  const output = build(options, x);
  const edits = Object.entries(output.edits ?? {});
  const taken = Object.keys(output.files).find((file) => plan.exists(file));
  if (taken) throw new UsageError(`${taken} already exists; nothing was changed`);
  const missing = edits.find(([file]) => !plan.exists(file));
  if (missing) throw new UsageError(`${missing[0]} does not exist; nothing was changed`);
  for (const [file, content] of Object.entries(output.files)) plan.write(file, content);
  for (const [file, change] of edits) {
    const before = plan.read(file);
    const after = change(before);
    if (after !== before) plan.write(file, after);
  }
  console.log(
    `${options.dryRun ? "PLAN" : "CREATED"} ${options.kind} ${x.name}\n${plan.lines.join("\n")}\nNext:\n${output.next.map((item) => `- ${item}`).join("\n")}`,
  );
  return 0;
}
