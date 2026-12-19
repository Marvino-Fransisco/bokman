---
name: legacy-refactor
description: Refactor an existing TypeScript backend to the bokman layout, one module at a time, with recorded behaviour that must not change. Use when asked to restructure, modularize or tidy up an existing project.
---

# legacy-refactor

Preconditions: `bokman setup` has run (report mode is enough), the tests pass and the working tree is clean. Ask the user to commit or stash first; never discard their work.

Choose the way with the user:

- **Layers exist, only the folders differ** (entities, ports, use cases): move everything at once with `bokman fix structure`.
- **Anything else** (routes that query tables, shared services): move one module at a time with `bokman refactor`.

## All at once

1. `bokman add kernel` when there is no shared kernel.
2. `bokman fix structure --plan` writes `bokman.structure.json` with a place for every file. Complete `moves` for what it lists under "Check by hand"; a source and target that both end with `/` move a folder.
3. `bokman fix structure` moves the files, rewrites the imports and removes barrels. It stops before changing anything when the plan is wrong.
4. Update package scripts and ORM and build configuration. Generate a migration to prove that the schema did not change, run the type check and all tests, and delete the plan.

Keep this move in a commit of its own, without logic changes. Then improve each module until `bokman check` has no warnings left in it.

## One module at a time

A step is done only when its command says so. Never change `status` in `refactor/plan.json` or a file in `refactor/baselines` by hand. `bokman refactor status` shows where you are.

Once:

1. `bokman refactor start` switches to the branch `<repository>-bokman-refactor` and adds the shared kernel. Commit.
2. `bokman refactor analyze` reads the tables (Drizzle, Prisma, TypeORM), their foreign keys, the endpoints and the capabilities (outside technologies such as `rabbit-mq`, `redis`, `email` or `s3-storage`, found by their package), and writes `refactor/levels.md`.
3. `bokman refactor plan` writes `refactor/plan.json`. This is the judgement step; review it with the user:
   - the name of each module and the tables it owns; merge modules that are one business concept;
   - `capabilities`: each starts as a module of its own. Keep it that way when several modules use it, or move it to the module that owns it;
   - `database`: the variable the app reads its URL from, and the commands that migrate and seed an empty PostgreSQL;
   - `environment`: test values the app needs to start. The app also reads its own `.env`, so replace every key of a payment, mail or other outside service with a harmless value;
   - `ignoredEdges` and `extraEdges` (`from`, `to`, `reason`) when a foreign key should not order the modules, or a hidden dependency should;
   - `slices` (`name`, `status: "pending"`, `tables`, `capabilities`) for a module too large for one step; list first the slices the others need.
   Run `bokman refactor plan` again to refresh the levels, then `bokman refactor plan --check`. Commit.

For each module or slice:

1. `bokman refactor next` picks it and writes its work list in `refactor/work`.
2. `bokman refactor scenarios <module>` writes one file per endpoint. Fill in the full path with its prefix, headers, body and expected status, and remove `todo`; then run it with `--check`. Never put a real token in a file.
3. `bokman refactor baseline <module>` records the replies and the changed rows twice, in its own PostgreSQL (needs Docker). Values that differ between the two runs go to `normalize`; check that list, because those are no longer compared. Commit before changing code.
4. Do the work list. Create code with `bokman add`. Routes stay where they are and call the public interface of the module; tables keep their names.
5. `bokman refactor verify <module>` checks the old code, the rules, the tests and `bokman doctor`, records again and compares. It marks the module done. Commit.

`bokman refactor why <file> --node <table or capability>` shows how a file reaches a table or technology.

## When a check fails

- A difference with the baseline means behaviour changed: fix the code, not the scenario or the test.
- An endpoint that cannot be compared goes to `ignoredEndpoints` (`"GET /x": "reason"`), and a file that may keep writing a table, such as a seeder, to `writeExceptions` (`"file": "reason"`).
- A change of a route, reply or table that the user wants goes in its own commit after the module is done.

When every module is done, set the groups to `strict` with `bokman setup --strict` and delete the folder `refactor`.
