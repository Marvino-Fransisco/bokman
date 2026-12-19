import { kebab, pascal, plural } from "../../linter/place";
import { UsageError } from "../shared/context";
import { Draft } from "./draft";
import { databaseKit, namesOf } from "./names";
import { addPersistence, registration } from "./postgres";

export type ModuleOptions = { target: string; name: string; aggregate: string; dryRun: boolean };

const NAME = /^[a-zA-Z][a-zA-Z0-9-]*$/;

export function moduleFiles(name: string, aggregate: string): Record<string, string> {
  const module = kebab(name);
  const root = kebab(aggregate);
  const folder = plural(root, {});
  const M = pascal(module);
  const R = pascal(root);
  const r = R.slice(0, 1).toLowerCase() + R.slice(1);
  const many = pascal(folder).slice(0, 1).toLowerCase() + pascal(folder).slice(1);
  const code = M === R ? M : `${M}.${R}`;
  const base = `modules/${module}`;
  const application = `${base}/application/${folder}`;
  return {
    [`${base}/domain/${folder}/constants/${root}.ts`]: `export const ${root.replaceAll("-", "_").toUpperCase()}_NAME_MAX_LENGTH = 100;
`,
    [`${base}/domain/${folder}/errors/${root}.error.ts`]: `import { defineError } from "@/shared-kernel/domain/errors/error-definition";

export const ${R}Error = {
  invalidName: defineError("BusinessRule", "${code}.InvalidName", "The name is empty or too long."),
};
`,
    [`${base}/domain/${folder}/${root}.entity.ts`]: `import type { BaseEntity } from "@/shared-kernel/domain/entities/base-entity";
import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { ${root.replaceAll("-", "_").toUpperCase()}_NAME_MAX_LENGTH } from "./constants/${root}";
import { ${R}Error } from "./errors/${root}.error";

export type ${R} = BaseEntity & {
  readonly name: string;
};

export function create${R}(id: string, name: string, now: Date): ${R} {
  const normalized = name.trim();
  if (normalized.length === 0 || normalized.length > ${root.replaceAll("-", "_").toUpperCase()}_NAME_MAX_LENGTH) {
    throw new ErrorException(${R}Error.invalidName);
  }
  return { id, name: normalized, createdAt: now, updatedAt: now, deletedAt: null };
}
`,
    [`${base}/domain/${folder}/${root}-repository.ts`]: `import type { ${R} } from "./${root}.entity";

export interface ${R}Repository {
  getByIdAsync(id: string, signal?: AbortSignal): Promise<${R} | undefined>;
  addAsync(${r}: ${R}, signal?: AbortSignal): Promise<void>;
}
`,
    [`${application}/dtos/request/create-${root}.request.ts`]: `export type Create${R}Request = {
  readonly name: string;
};
`,
    [`${application}/dtos/response/create-${root}.response.ts`]: `export type Create${R}Response = {
  readonly id: string;
};
`,
    [`${application}/mappers/${root}.mapper.ts`]: `import type { ${R} } from "../../../domain/${folder}/${root}.entity";
import type { Create${R}Response } from "../dtos/response/create-${root}.response";

export function toCreate${R}Response(${r}: ${R}): Create${R}Response {
  return { id: ${r}.id };
}
`,
    [`${application}/commands/create-${root}.handler.ts`]: `import type { Clock } from "@/shared-kernel/application/contracts/outbound/clock";
import type { ${R}Repository } from "../../../domain/${folder}/${root}-repository";
import { create${R} } from "../../../domain/${folder}/${root}.entity";
import type { Create${R}Request } from "../dtos/request/create-${root}.request";
import type { Create${R}Response } from "../dtos/response/create-${root}.response";
import { toCreate${R}Response } from "../mappers/${root}.mapper";

export function createCreate${R}Handler(${many}: ${R}Repository, clock: Clock) {
  return {
    async handleAsync(request: Create${R}Request, signal?: AbortSignal): Promise<Create${R}Response> {
      const ${r} = create${R}(crypto.randomUUID(), request.name, clock.now());
      await ${many}.addAsync(${r}, signal);
      return toCreate${R}Response(${r});
    },
  };
}
`,
    [`${base}/api/public/${module}-module.ts`]: `import type { Create${R}Request } from "../../application/${folder}/dtos/request/create-${root}.request";
import type { Create${R}Response } from "../../application/${folder}/dtos/response/create-${root}.response";

export interface ${M}Module {
  create${R}Async(request: Create${R}Request, signal?: AbortSignal): Promise<Create${R}Response>;
}
`,
    [`${base}/api/public/${module}.module.ts`]: `import type { createCreate${R}Handler } from "../../application/${folder}/commands/create-${root}.handler";
import type { ${M}Module } from "./${module}-module";

export function create${M}Module(create${R}: ReturnType<typeof createCreate${R}Handler>): ${M}Module {
  return {
    create${R}Async: (request, signal) => create${R}.handleAsync(request, signal),
  };
}
`,
    [`${base}/${module}.module-definition.ts`]: `import type { Clock } from "@/shared-kernel/application/contracts/outbound/clock";
import type { ${M}Module } from "./api/public/${module}-module";
import { create${M}Module } from "./api/public/${module}.module";
import { createCreate${R}Handler } from "./application/${folder}/commands/create-${root}.handler";
import type { ${R}Repository } from "./domain/${folder}/${root}-repository";

export function compose${M}Module(${many}: ${R}Repository, clock: Clock): ${M}Module {
  return create${M}Module(createCreate${R}Handler(${many}, clock));
}
`,
    [`tests/${module}/domain/${root}.test.ts`]: `import { describe, expect, test } from "bun:test";
import { create${R} } from "@/modules/${module}/domain/${folder}/${root}.entity";

const now = new Date("2026-01-01T00:00:00Z");

describe("${root}", () => {
  test("is created with a trimmed name", () => {
    expect(create${R}("id", " First ", now)).toMatchObject({ id: "id", name: "First", createdAt: now });
  });

  test("rejects an empty name", () => {
    expect(() => create${R}("id", "  ", now)).toThrow("${code}.InvalidName");
  });
});
`,
    [`tests/${module}/application/create-${root}.handler.test.ts`]: `import { describe, expect, test } from "bun:test";
import { createCreate${R}Handler } from "@/modules/${module}/application/${folder}/commands/create-${root}.handler";
import type { ${R} } from "@/modules/${module}/domain/${folder}/${root}.entity";

describe("create ${root}", () => {
  test("stores the new ${root}", async () => {
    const stored: ${R}[] = [];
    const repository = {
      getByIdAsync: async (id: string) => stored.find((item) => item.id === id),
      addAsync: async (item: ${R}) => {
        stored.push(item);
      },
    };
    const handler = createCreate${R}Handler(repository, { now: () => new Date("2026-01-01T00:00:00Z") });
    const response = await handler.handleAsync({ name: "First" });
    expect(stored.map((item) => item.id)).toEqual([response.id]);
  });
});
`,
  };
}

export function addModule(options: ModuleOptions): number {
  if (!NAME.test(options.name) || !NAME.test(options.aggregate))
    throw new UsageError("Names use letters, digits and dashes, such as billing or price-list");
  const draft = new Draft(options.target, options.dryRun);
  if (!draft.exists("shared-kernel/domain/errors/error-exception.ts"))
    throw new UsageError("This project has no bokman shared kernel; run bokman add kernel first");
  const x = namesOf(options.name, options.aggregate);
  const kit = databaseKit(draft);
  const definition = `${x.base}/${x.module}.module-definition.ts`;
  const files = Object.entries(moduleFiles(options.name, options.aggregate)).filter(
    ([file]) => !kit || file !== definition,
  );
  for (const [file, content] of files) draft.create(file, content);
  if (kit) {
    addPersistence(draft, x, kit, ["getByIdAsync", "addAsync"], "name: text().notNull()");
    for (const [file, content] of Object.entries(registration(x, kit))) draft.create(file, content);
  } else draft.next.push(`implement ${x.R}Repository in infrastructure`);
  draft.next.push(
    "add an endpoint with bokman add command, query or aggregate and --http; it composes the module in the API host",
    "run bokman check and the tests",
  );
  return draft.commit(`module ${x.module}`);
}
