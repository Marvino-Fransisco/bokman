---
name: create-migration
description: Create, review, list, apply or undo a Drizzle migration, or move tables to the Postgres schema of their module. Use when a table changes, instead of writing SQL files by hand.
---

# create-migration

Use the scripts of the project (`db:generate` and `db:migrate` when they exist), otherwise `drizzle-kit generate --name <name>`.

1. Change the `<entity>.schema.ts` file. Every table and enum is created from `<module>Schema` (BKM040). Tables are the snake_case plural of the entity, the export is `<tableName>Table`, checks are `ck_<table>_<description>` and lengths come from domain constants.
2. Generate the migration and read the SQL before applying it.
3. A rename must be a rename. When the SQL drops and creates a table, column or constraint that holds data, generate it again with the rename, or edit the migration.
4. Never edit a migration that another database has already applied; add a new one.
5. Apply it to a local database and run the integration tests.

Ask the user before applying a migration to a database that others use.

## Without a prompt

`drizzle-kit generate --output json --name <name>` lists unresolved renames as `missing_hints`. Run it again with one hint per item:

```bash
drizzle-kit generate --output json --name <name> --hints '[{"type":"rename","kind":"table","from":["public","orders"],"to":["order","orders"]}]'
```

## One schema per module

`infrastructure/postgresql/configurations/<module>.schema.ts` declares it once:

```ts
export const orderSchema = snakeCase.schema("order");
```

To move existing tables out of `public`, take one module at a time, each in its own migration:

1. Create the tables and enums from `<module>Schema` and generate with a rename hint for each. The SQL must be `CREATE SCHEMA` and `ALTER … SET SCHEMA`; that keeps rows, indexes, constraints and foreign keys. A `DROP` or `CREATE TABLE` is wrong.
2. Search the raw SQL for the table names and qualify them (`"order".orders`). Unqualified names stop working. Raw SQL touches only the schema of its own module.
3. Test it on a database with rows: apply the older migrations, insert data, apply the new one, count again.
4. Tell the user what else reads the tables: other applications, dashboards and generated APIs need the new schema in the same release, and the database role needs access to it. The migration history stays where it is.

## List and undo

- Migrations that are not applied yet are the folders missing from the migration history table.
- Drizzle has no down migration. Delete a migration folder only when no database has applied it, then generate it again. Otherwise add a migration that reverses the change.
