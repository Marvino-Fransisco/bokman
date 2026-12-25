import { defineConfig } from "drizzle-kit";
import { readDatabaseOptions } from "./modules/persistence/infrastructure/postgresql/configurations/database.options";

export default defineConfig({
  dialect: "postgresql",
  out: "./modules/persistence/infrastructure/postgresql/migrations",
  schema: [
    "./modules/*/infrastructure/postgresql/**/*.schema.ts",
    "./modules/*/infrastructure/postgresql/**/*.enum.ts",
  ],
  migrations: { table: "migration_histories", schema: "public" },
  dbCredentials: { url: readDatabaseOptions(process.env).url },
});
