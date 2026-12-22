import { entityFile, postgresOf, repositoryContract, type DatabaseKit, type Names } from "./names";
import type { Draft } from "./draft";
import { relativeImport } from "./source";

export const tableFile = (x: Names) => `${postgresOf(x)}/${x.folder}/configurations/${x.root}.schema.ts`;
export const repositoryFile = (x: Names) => `${postgresOf(x)}/${x.folder}/repositories/${x.root}-repository.ts`;
export const queryFile = (x: Names, name: string) => `${postgresOf(x)}/${x.folder}/queries/${name}.query.ts`;
const schemaFile = (x: Names) => `${postgresOf(x)}/configurations/${x.module}.schema.ts`;

const METHODS = {
  getByIdAsync: (x: Names) => `    async getByIdAsync(id) {
      const [${x.r}] = await getConnection(db).select().from(${x.many}Table).where(eq(${x.many}Table.id, id));
      return ${x.r};
    },`,
  addAsync: (x: Names) => `    async addAsync(${x.r}) {
      await getConnection(db).insert(${x.many}Table).values(${x.r});
    },`,
  saveAsync: (x: Names) => `    async saveAsync(${x.r}) {
      await getConnection(db).update(${x.many}Table).set(${x.r}).where(eq(${x.many}Table.id, ${x.r}.id));
    },`,
  removeAsync: (x: Names) => `    async removeAsync(${x.r}) {
      await getConnection(db).delete(${x.many}Table).where(eq(${x.many}Table.id, ${x.r}.id));
    },`,
};

export type RepositoryMethod = keyof typeof METHODS;
export const repositoryMethod = (x: Names, method: RepositoryMethod) => METHODS[method](x).trim().replace(/,$/, "");

export function addPersistence(
  draft: Draft,
  x: Names,
  kit: DatabaseKit,
  methods: RepositoryMethod[],
  columns = "",
  owned = false,
): void {
  if (!draft.exists(schemaFile(x)))
    draft.create(
      schemaFile(x),
      `import { snakeCase } from "drizzle-orm/pg-core";\n\nexport const ${x.m}Schema = snakeCase.schema("${x.module.replaceAll("-", "_")}");\n`,
    );
  const table = x.folder.replaceAll("-", "_");
  const kept = [columns, owned ? "ownerId: text().notNull()" : ""].filter(Boolean).join(", ");
  const imported = [owned ? "index" : "", kept ? "text" : ""].filter(Boolean).join(", ");
  draft.create(
    tableFile(x),
    `${imported ? `import { ${imported} } from "drizzle-orm/pg-core";\n` : ""}import { entity } from "${kit.columns}";
import { ${x.m}Schema } from "${relativeImport(tableFile(x), schemaFile(x))}";

export const ${x.many}Table = ${x.m}Schema.table("${table}", { ...entity${kept ? `, ${kept}` : ""} }${owned ? `, (table) => [index("ix_${table}_owner_id").on(table.ownerId)]` : ""});
`,
  );
  draft.create(
    repositoryFile(x),
    `import { eq } from "drizzle-orm";
import type { Database } from "${kit.database}";
import { getConnection } from "${kit.connection}";
import type { ${x.R}Repository } from "${relativeImport(repositoryFile(x), repositoryContract(x))}";
import { ${x.many}Table } from "../configurations/${x.root}.schema";

export function create${x.R}Repository(db: Database): ${x.R}Repository {
  return {
${methods.map((method) => METHODS[method](x)).join("\n\n")}
  };
}
`,
  );
  draft.next.push(`create the migration for ${x.folder} with the create-migration skill`);
}

export function registration(x: Names, kit: DatabaseKit): Record<string, string> {
  return {
    [`${x.base}/infrastructure/${x.module}.registration.ts`]: `import type { Database } from "${kit.database}";
import type { Clock } from "@/shared-kernel/application/contracts/outbound/clock";
import type { ${x.M}Module } from "../api/public/${x.module}-module";
import { create${x.M}Module } from "../api/public/${x.module}.module";
import { createCreate${x.R}Handler } from "../application/${x.folder}/commands/create-${x.root}.handler";
import { create${x.R}Repository } from "./postgresql/${x.folder}/repositories/${x.root}-repository";

export function compose${x.M}Module(db: Database, clock: Clock): ${x.M}Module {
  return create${x.M}Module(createCreate${x.R}Handler(create${x.R}Repository(db), clock));
}
`,
  };
}

export const entityImport = (x: Names, from: string) => relativeImport(from, entityFile(x));
