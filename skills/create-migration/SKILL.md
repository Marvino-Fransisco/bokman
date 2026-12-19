---
name: create-migration
description: Create, review and apply a Drizzle migration. Use when a table schema changes, instead of writing SQL files by hand.
---

# create-migration

Use the scripts of the project (`db:generate` and `db:migrate` when they exist), otherwise `drizzle-kit generate --name <name>`.

1. Change the `<entity>.schema.ts` file. Tables are the snake_case plural of the entity, the export is `<tableName>Table`, checks are `ck_<table>_<description>` and lengths come from domain constants.
2. Generate the migration and read the SQL before applying it.
3. A rename must be a rename. When the SQL drops and creates a table, column or constraint that holds data, answer the rename prompt again or edit the migration.
4. Never edit a migration that another database has already applied; add a new one.
5. Apply it to a local database and run the integration tests.

Ask the user before applying a migration to a database that others use.
