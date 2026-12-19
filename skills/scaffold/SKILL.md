---
name: scaffold
description: Generate the files of an aggregate, child entity, value object, domain service, command, query, worker or provider wire type in a module. Use instead of writing these files by hand.
---

# scaffold

```bash
bokman add <kind> <name> --module <module> [--dry-run]
```

| Kind | Options | Writes |
| --- | --- | --- |
| `aggregate` | | root, repository contract, errors, constants, create handler, DTOs, mapper and a domain test |
| `entity` | `--aggregate <root>` | a child in `entities`; only the root creates and changes it |
| `value-object` | `--aggregate <root>`, or none for `domain/shared` | the value object with a placeholder check, its error and a failing test; only for a value with a rule |
| `domain-service` | `--aggregates <root>,<root>` | one function over several roots and a failing test |
| `command` | `--aggregate <root>` | request, handler that loads, changes and saves the root, a function on the root, `saveAsync` and `notFound` when missing, a failing test |
| `query` | `--aggregate <root>` | request, criteria, result, response, mapper, handler and a failing test |
| `worker` | | a worker that runs until its signal is aborted and a failing test |
| `external-request`, `external-response` | `--provider <provider> [--api-version 1]` | the wire type of a provider |

`--aggregate` takes the root (`invoice`), not the folder. A command that only creates the root comes with `aggregate`.

- An existing file stops the command and nothing is changed.
- Generated tests fail until you write them, and a new `saveAsync` fails the type check until the repository implements it.
- The command does not change the public interface, the facade, the composition or the database code. It prints those steps under **Next**; do every one of them.
- Afterwards run `bokman check` and the tests.
