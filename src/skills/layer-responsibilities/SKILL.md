---
name: layer-responsibilities
description: Decide where validation, logic, DTOs, mappers and enums belong (API, Request DTO, value object, domain, handler, repository or query). Use before writing or changing a controller, DTO, mapper, enum, value object, entity, handler, repository or query.
---

# layer-responsibilities

A module holds everything it needs: `domain`, `application`, `infrastructure` and `api`. `api/public` is the only way in: other modules, its controllers and its workers call it, never handlers, entities or adapters.

`src` has `hosts` (compose the modules and hold the HTTP pipeline in `hosts/<host>/http`), `shared-kernel` (building blocks without technology, and in `shared-kernel/modules` what the entry points of every module share, such as access policies and the response helpers) and `modules` (business modules and technical modules). `tests` is beside `src`. An older project has the three folders at its root; keep them there. There is no `platform`, `shared` or `common` folder (BKM028, BKM037).

A technical module offers one capability and holds its connection: `persistence` (PostgreSQL, transactions), `key-value` (Redis), and `caching`, `messaging`, `email` and `object-storage` when the project adds them. The names are the `technicalModules` option of the config. It knows no business module (BKM087). Only an adapter in the `infrastructure` of a business module calls it, through its `api/public` (BKM027, BKM050): a handler takes an outbound contract named after its own need and never a connection. A call to another business module inside `unitOfWork.runAsync` needs a member the owner declared as `JoinsCallerTransaction<…>` (BKM088).

## Folders

- `domain/<plural-root>`: `<root>.entity.ts` and `<root>-repository.ts`, then `entities` (children), `value-objects`, `enumerations`, `errors` and `constants`. `domain/shared` holds what several aggregates use, never an entity. `domain/services` holds logic over several roots.
- `application/<plural-root>` or `application/common`: `commands`, `queries`, `constants`, `contracts/{inbound,outbound}`, `dtos/{message,params,query,request,response,result}`, `enumerations`, `mappers` and `permissions`.
- `infrastructure/<technology>/<plural-root>`: `configurations`, `repositories`, `queries`, `sql`, `constants`.
- `api/public`, `api/http/controllers`, `api/workers`.

## Where logic goes

| Question | Place |
| --- | --- |
| Can one value be invalid on its own? | a value object with `create<Name>` |
| Is it a rule of one root? | a function of that root, beside its type |
| Is it a rule over several roots? | one function in `domain/services` |
| Does it load, call the domain and save? | a handler in `commands` |
| Does it only read? | a handler in `queries` with a `Query<TInput, TOutput>` |
| Does it only change shape? | a `to<Target>` function in `mappers` |
| Does it talk to a database or provider? | an adapter in `infrastructure` behind a contract |

- Entities are immutable: every property is `readonly`, `create<Name>` builds one, and a change returns a new one that the handler saves.
- Aggregates refer to each other by id. Only a root creates and changes its children.
- Emails, phone numbers, prices, amounts, currencies and URLs are value objects. A value object that only wraps a value is not worth having.
- A handler never checks a business rule, never returns an entity or a Result, and declares no helper function.
- Time comes from `Clock`, never from `new Date()` or `Date.now()`.

## DTOs per hop

| Hop | In | Out |
| --- | --- | --- |
| API and handler | `dtos/request` | `dtos/response` |
| Handler and query | `dtos/query` | `dtos/result` |
| Handler and repository or adapter | `dtos/params` or primitives | entities, params or primitives |
| Module and module through a message | `dtos/message` | `dtos/message` |

## Repository or query

A repository loads whole roots to change them, adds, saves, removes and cleans up (`get`, `add`, `save`, `remove`, `delete`, `purge`). Every other read is a query: a join, a projection, a filter, a page, a count or an existence check.

## Errors and replies

Throw `new ErrorException(OrderError.notFound)`. The catalog owns the category, code and public message:

| Situation | Category | HTTP |
| --- | --- | --- |
| Request rule the domain does not own | `Validation` | 400 |
| No signed-in user | `Unauthenticated` | 401 |
| Caller may not | `Forbidden` | 403 |
| Missing resource | `NotFound` | 404 |
| Concurrent change or duplicate | `Conflict` | 409 |
| Business rule | `BusinessRule` | 422 |
| Rate or ban refusal | `TooManyRequests` | 429 |
| A dependency is down | `Unavailable` | 503 |

Codes are `<Module>.<Concept>.<Reason>` or `<Owner>.<Reason>`. Controllers answer with `apiResponses.of(value)` or `apiResponses.empty()`. A file is streamed with `fileResponses.download(file)` or `fileResponses.inline(file)`, and a reply a third party dictates, such as the acknowledgement of a webhook, is sent with `rawResponses.empty()`, `text` or `json` from a route that names that party in its options, `raw: "Midtrans payment notification"`; an action uses one of the three helpers, and failures are still thrown as an `ErrorException`. Every route declares `access`: `hasPermission(...)`, `authenticated` or `allowAnonymous`.
