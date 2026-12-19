import { defineConfig } from "drizzle-kit";
import { readDatabaseOptions } from "./platform/persistence/configurations/database.options";

export default defineConfig({
  dialect: "postgresql",
  out: "./platform/persistence/migrations",
  schema: [
    "./modules/*/infrastructure/postgresql/**/*.schema.ts",
    "./modules/*/infrastructure/postgresql/**/*.enum.ts",
  ],
  migrations: { table: "migration_histories", schema: "public" },
  dbCredentials: { url: readDatabaseOptions(process.env).url },
});
