---
name: testing
description: Pick the test kind for a change (domain, handler, module, repository, controller, worker, platform), and put it in the right place. Use when writing or changing tests, or after adding code that has no test yet.
---

# testing

Tests live in `tests`, mirror the code and hold one suite per `<subject>.test.ts`.

| Change | Where |
| --- | --- |
| Rule of a root, child or value object | `tests/<module>/domain` |
| Handler logic | `tests/<module>/application`, with in-memory contracts |
| Repository, query or mapping | `tests/<module>/infrastructure`, against a real database |
| Route, status, envelope, access | `tests/<module>/api/http`, with `app.handle(new Request(...))` |
| Worker loop | `tests/<module>/api/workers` |
| A use case through the public API | `tests/<module>/integration` |
| Shared technology | `tests/platform/<capability>` |
| A process across hosts | `tests/e2e` |

- Name a test as a sentence about behaviour, and separate arrange, act and assert with a blank line.
- Build entities with their `create<Name>` function and pass a fixed `Clock`.
- Assert errors by code, such as `Order.NotFound`, not by message.
- For a bug, write the failing test first.
- Run the tests and `bokman check` before you call the change done.
