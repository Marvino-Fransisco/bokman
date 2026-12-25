---
name: testing
description: Pick the test kind for a change (domain, handler, module, repository, controller, worker, host), and put it in the right place. Use when writing or changing tests, or after adding code that has no test yet.
---

# testing

Tests live in `tests`, mirror the code and hold one suite per `<subject>.test.ts`.

| Change | Where |
| --- | --- |
| Rule of a root, child or value object | `tests/<module>/domain` |
| Handler logic | `tests/<module>/application`, with in-memory contracts |
| Repository, query or mapping | `tests/<module>/infrastructure`, against a real database |
| Route, status, envelope, file or raw reply, access | `tests/<module>/api/http`, with `app.handle(new Request(...))` |
| Worker loop | `tests/<module>/api/workers` |
| A use case through the public API | `tests/<module>/integration` |
| HTTP pipeline of a host | `tests/hosts/<host>` |
| Technical module | `tests/<module>/{infrastructure,api/public}` |
| A process across hosts | `tests/e2e` |

- Name a test as a sentence about behaviour, and separate arrange, act and assert with a blank line.
- Build entities with their `create<Name>` function and pass a fixed `Clock`.
- Assert errors by code, such as `Order.NotFound`, not by message.
- For a bug, write the failing test first.
- Run the tests and `bokman check` before you call the change done.

## Running them

- `bokman test [bun test options]` runs the tests and shows only the failures.
- `bokman test mutate [--module <module>]` changes the domain and application code and counts how many changes the tests notice. Below 50% it fails; add assertions for what `reports/mutation/<module>/mutation.html` marks as Survived. It takes minutes, so run it after finishing a module and not after every change.
- `bokman add test perf <name>` writes a k6 scenario, and `bokman test perf <name> --base-url <url>` runs it in Docker against a running API. Only use an address the user named; never load production.
