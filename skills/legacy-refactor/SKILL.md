---
name: legacy-refactor
description: Refactor an existing TypeScript backend to the bokman layout, one module at a time, without changing behaviour. Use when asked to restructure, modularize or tidy up an existing project.
---

# legacy-refactor

Preconditions: `bokman setup` has run in `report` mode, the tests pass, and the working tree is clean. Ask the user to commit or stash first; never discard their work.

## Once

1. Run `bokman check` and the tests, and write down both results.
2. Run `bokman add kernel` when the project has no shared kernel.
3. List the modules, the roots in each module and the children of each root. Show the user this list, and every change a client or database would notice (routes, reply shape, table and constraint names), and agree on it before moving files.

4. Run `bokman fix structure --plan`. It writes `bokman.structure.json` with a proposed place for every file and lists under "Check by hand" what it could not decide. Complete `moves` for those files; a source and target that both end with `/` move a folder.
5. Run `bokman fix structure`. It needs a clean Git tree, moves the files, rewrites the imports and replaces barrels with direct imports. When the plan is wrong it stops before changing anything.
6. Update the paths it cannot know: package scripts, ORM and build configuration. Generate a migration to prove that the schema did not change. Then run the type check and all tests, and delete the plan.

Keep this move in a commit of its own, without logic changes.

## Each module

1. Cover behaviour that has no test, at least one success and one failure per endpoint.
2. Then change the shape: one error catalog per concept, read-only entities, a split of repositories into repositories and queries, one handler per use case, and the facade in `api/public`.
3. Run the type check, the tests and `bokman check`. The module is done when it has no warnings left.

Keep agreed route, reply and database changes in their own commits. When every module is done, set the groups to `strict` in `eslint.config.mjs`.

A test that fails after a move means behaviour changed: fix the code, not the test.
