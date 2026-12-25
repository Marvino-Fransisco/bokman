import type { EmptyRelations } from "drizzle-orm";
import type { PgAsyncTransaction } from "drizzle-orm/pg-core";
import { drizzle, type PostgresJsQueryResultHKT } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type { DatabaseOptions } from "../../infrastructure/postgresql/configurations/database.options";

export function createPostgresConnection(options: DatabaseOptions) {
  return drizzle({ client: postgres(options.url, { prepare: false }) });
}

export type Database = ReturnType<typeof createPostgresConnection>;
export type Transaction = PgAsyncTransaction<PostgresJsQueryResultHKT, EmptyRelations>;
export type DatabaseContext = Database | Transaction;
