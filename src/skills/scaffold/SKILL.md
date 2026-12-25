---
name: scaffold
description: Generate and wire an aggregate with CRUD, a field, child entity, value object, domain service, command, query, endpoint, controller, permission, worker, provider wire type or test in a module. Use instead of writing these files and registrations by hand.
---

# scaffold

```bash
bokman add <kind> <name> --module <module> [--dry-run]
```

| Kind | Options | Writes |
| --- | --- | --- |
| `database` | no module | the technical module `modules/persistence` (Drizzle and PostgreSQL); do this before adding modules that store data |
| `aggregate` | `[--fields …] [--crud [--http]] [--owned]` | root, errors, repository contract, table and repository; `--crud` adds create, update, delete, get and a paged search with a passing test; `--owned` makes every row belong to its caller |
| `field` | `--aggregate <root> --type <type> [--entity <child>]` | one more property: entity, `create`, column, and for a CRUD root the update, requests, response, mapper, queries and endpoint body |
| `entity` | `--aggregate <root> [--fields …]` | a child in `entities`; only the root creates and changes it |
| `value-object` | `[--aggregate <root>]` | the value object with a placeholder check, its error and a failing test; only for a value with a rule |
| `domain-service` | `--aggregates <root>,<root>` | one function over several roots |
| `command` | `--aggregate <root> [--http [--raw "<who>"]]` | request, handler that loads, changes and saves the root, and the function on the root |
| `query` | `--aggregate <root> [--paged] [--http [--file \| --raw "<who>"]]` | request, criteria, handler and the Drizzle query, on the shared result, response and mapper of the root |
| `controller` | | an empty controller, registered in the API host |
| `worker` | | a worker that runs until its signal is aborted |
| `external-request`, `external-response` | `--provider <provider> [--api-version 1]` | the wire type of a provider |
| `test <kind>` | | a failing first test; kinds: `domain`, `handler`, `repository`, `query`, `controller`, `worker`, `integration`, `e2e` |

`--aggregate` takes the root (`invoice`), not the folder.

## Firewall

`bokman add firewall` writes and wires the whole Firewall module. The gate must be used before the routes: a route added before it never gives its place back. The `FIREWALL_*` variables in `firewall.options.ts` change the limits; with `FIREWALL_FAIL_MODE=Closed` (the default) the API answers 503 while Redis is down. During development `bokman reset firewall --ip <address>` lifts a ban, and `--all` clears everything.

## Rows that belong to a user

`--owned` adds an indexed `ownerId` to the root. The controller takes it from `getCallerIdAsync(request)`, never from the body. Queries filter on it, and a command answers not found when the row belongs to somebody else. Routes need a signed-in caller instead of a permission, and the response leaves `ownerId` out. Commands and queries added later to an owned root are scoped the same way. The generated test covers a second owner in the handlers; test the scoping of the queries against a database.

An older project needs `getCallerIdAsync(request): Promise<string | null>` on `AccessChecker` and its checkers, and the same decoration of `createAccessPlugin` as the project template.

## Wiring

Commands, queries and CRUD are added to the public interface, the facade and the composition of the module. A module with several public interfaces needs `--contract <name>`. Workers, value objects, services and children are not wired.

`--http` adds the endpoint to `<aggregates>.controller.ts`, or to `--controller <name>`, and registers a new controller in the API host. A controller is served at `/<module>/<controller>`: one named after its module at `/<module>`, and a name that starts with its module drops that part (`firewall-bans` in `firewall` is `/firewall/bans`):

| Name | Endpoint | Access |
| --- | --- | --- |
| `create-…` | `POST /` | permission |
| `update-…` | `PUT /:id` | permission |
| `delete-…` | `DELETE /:id` | permission |
| any other command | `POST /:id/<words>` | permission |
| query | `GET /:id`, with `--paged` `GET /` | any signed-in user |

With `--http`, `--file` on a query makes the endpoint stream a file with `fileResponses.download`: the query gets its own response with `content`, `name` and `type`, and a mapper to fill in. `--raw "Midtrans payment notification"` makes the endpoint answer with `rawResponses` and declares `raw` in the route options; use it only when a third party dictates the reply, such as a webhook. The route keeps its access, so verify the caller in the handler before you open it with `allowAnonymous`.

Commands need `<Root>Permissions.manage`, which is created with them; `--permission` creates it without an endpoint. The template refuses everybody until the host gets a real `AccessChecker`. Narrow a query whose data is not for every signed-in user.

## Fields

`--fields "title:string,note:string?"`. A type is `string`, `number`, `integer`, `boolean`, `date`, or an existing value object over a string or number; `?` makes it optional. Names such as `email`, `price` and `amount` need a value object (BKM058).

## After it

- An existing file or a taken route stops the command and nothing is changed.
- Do every step under **Next**. Code with its own logic is left alone and named there.
- Write the generated tests, which fail until then, and the rule in the function on the root.
- Create the migration with `create-migration`, then run `bokman check` and the tests.
