# bokman

Architecture, Sonar and compiler rules for modular TypeScript backends, shipped as one ESLint config.

## Install

Once per machine, from a clone of this repository:

```sh
bun add -g /path/to/bokman
```

Then in any project:

```sh
bokman setup
```

| Folder | What setup does |
| --- | --- |
| Empty | Writes a running Elysia API with the shared kernel, the HTTP platform and tests, and turns the rules on in `strict` mode |
| Existing project | Keeps your files and source, and turns the rules on in `report` mode |

Both get `eslint.config.mjs`, the bokman and ESLint packages, a `lint` script when there is none, the agent skills in `.agents/skills` (linked from `.claude/skills`) and a block in `AGENTS.md`. Running it again updates the skills and keeps the ones you edited. `--dry-run` shows the plan, and `--hooks` adds two Claude Code hooks: one runs the check before the agent stops, the other blocks reading or changing `.env` files.

## Commands

| Command | Does |
| --- | --- |
| `bokman setup [dir]` | Bootstraps or adopts a project |
| `bokman check [dir]` | Lints and type checks; works without setup too |
| `bokman check config [dir]` | Finds committed secrets and tracked `.env` files |
| `bokman fix [dir]` | Applies the safe automatic fixes |
| `bokman fix async [dir]` | Renames promise-returning functions to end with `Async`, with their callers |
| `bokman add module <name> --aggregate <root>` | Writes a module with its first aggregate and tests |
| `bokman add database` | Adds the Drizzle and PostgreSQL platform |
| `bokman add <kind> <name> --module <module>` | Writes and wires an aggregate (`--crud --http`), field, entity, value-object, domain-service, command, query, controller, worker, test or provider type; see `skills/scaffold` |
| `bokman format [dir]` | Formats with Prettier; `bokman check` fails on unformatted files when the project has a Prettier config |
| `bokman add kernel` | Adds the shared kernel and HTTP platform to an existing project |
| `bokman fix structure [dir] --plan` | Proposes where every file of an older layout belongs, in `bokman.structure.json` |
| `bokman fix structure [dir]` | Applies the edited plan: moves files with Git, rewrites imports and removes barrels |
| `bokman list`, `bokman explain <BKMnnn>` | Shows the rules |

## Configuration

```js
import bokman from "bokman";

export default bokman({ root: import.meta.dirname, architecture: "report", sonar: "report", style: "report" });
```

Each group takes `off`, `report` (warnings) or `strict` (errors, the default). Inline `eslint-disable` comments are ignored.

| Option | Meaning |
| --- | --- |
| `root` | Folder that holds `modules`, `platform`, `shared-kernel` and `hosts` |
| `aliases` | Import prefixes, default `{ "@/": "" }` |
| `irregularPlurals` | Aggregate names such as `{ person: "people" }` |
| `highRiskNames` | Extra entity property names that need a value object |
| `ignores` | Extra ignored globs |

## Layout

```text
hosts/                                  compose the modules
shared-kernel/{domain,application,modules}
platform/<capability>/<part>
modules/<module>/
  <module>.module-definition.ts
  domain/<aggregates>/<root>.entity.ts, <root>-repository.ts
  domain/<aggregates>/{entities,value-objects,enumerations,errors,constants}
  domain/{shared,services}
  application/<aggregates|common>/{commands,queries,constants,contracts,dtos,enumerations,mappers,permissions}
  infrastructure/<technology>/<aggregates>/{configurations,queries,repositories,sql}
  api/{public,http,workers}
tests/<module>/{domain,application,infrastructure,api,integration}
```

## Rules

The full list is in [docs/rules.md](docs/rules.md).

## Develop

`bun run check` runs the type check, the tests and the build. `dist` is not in Git; run `bun run build` after cloning. TypeScript 6 is bundled for parsing, so a project can use any TypeScript version.
