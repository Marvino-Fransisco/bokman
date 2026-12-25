# bokman

Architecture, Sonar and compiler rules for modular TypeScript backends and Next.js frontends, with a React component library, behind one `bokman` command.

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
| Empty | Writes a running Elysia API with the shared kernel, the HTTP pipeline of the host and tests, and turns the rules on in `strict` mode |
| Existing project | Keeps your files and source, and turns the rules on in `report` mode |

In a terminal, setup checks your machine, lets you choose what to set up, counts what each group of rules would report, shows the plan and asks before it writes. With `--yes`, in CI or started by an agent it asks nothing and uses the options:

```sh
bokman setup --yes --only rules,skills,format,hooks --mode architecture=strict,sonar=report
```

| Component | Gives you |
| --- | --- |
| `rules` | `eslint.config.mjs` and the `lint` script |
| `skills` | Agent skills in `.agents/skills`, linked from `.claude/skills` |
| `format` | Prettier; `bokman check` then fails on unformatted files |
| `database` | PostgreSQL with Drizzle, for projects with the shared kernel |
| `hooks`, `codex`, `pi` | Claude Code, Codex or pi runs the check before it stops, and may not read or change `.env` files. Codex asks you to trust the hooks (`/hooks`), pi to trust the project. With `pi`, pi-lens shows the rules on every edit and does not fix code by itself |
| `debugger` | `mcp-debugger` in `.mcp.json`, started with `npx` |
| `lsp` | The `typescript-lsp` plugin of Claude Code; needs `typescript-language-server` on the PATH |

Running setup again updates the skills and keeps the ones you edited, unless you pass `--skills-conflict override`. `--dry-run` shows the plan.

## Commands

| Command | Does |
| --- | --- |
| `bokman setup [dir]` | Bootstraps or adopts a project |
| `bokman doctor [dir]` | Checks the machine, the project and every component, with the command that repairs each problem |
| `bokman uninstall [dir]` | Removes what setup added and keeps your code and what you edited; `--only` removes one component |
| `bokman clean scan`, `bokman clean <build, reports, packages or all>` | Shows or deletes what can be made again; `--projects <dir>` takes every bokman project below a folder |
| `bokman test [options]` | Runs the tests and shows only the failures |
| `bokman test mutate [--module <module>]` | Mutation testing of domain and application with Stryker |
| `bokman test perf <scenario> --base-url <url>` | Runs a k6 scenario in Docker |
| `bokman refactor <step>` | Moves an old project to modules one by one, and compares its behaviour before and after; see `src/skills/legacy-refactor` |
| `bokman check [dir]` | Lints and type checks; works without setup too |
| `bokman check env [dir]` | Names the keys of the local `.env` files that nothing reads, such as a misspelled one. Prints no values and only warns |
| `bokman check env [dir] --list` | Lists every variable the source reads, with its type, default and rules. Does not open `.env` |
| `bokman check config [dir]` | Finds committed secrets and tracked `.env` files |
| `bokman fix [dir]` | Applies the safe automatic fixes |
| `bokman fix async [dir]` | Renames promise-returning functions to end with `Async`, with their callers |
| `bokman add module <name> --aggregate <root>` | Writes a module with its first aggregate and tests |
| `bokman add database` | Adds the technical module `modules/persistence`: Drizzle, PostgreSQL and the unit of work |
| `bokman add firewall` | Adds the Firewall module and the technical module `modules/key-value` (Redis): rate limits, a limit on running requests and growing bans in Redis, the ban history in PostgreSQL, and endpoints to list and lift bans. Needs Bun and `bokman add database` |
| `bokman reset firewall --ip <address>` | Clears the counters, bans and strikes of one visitor (`--user <id>`) or of everybody (`--all`). Only in development and only on a local Redis |
| `bokman add <kind> <name> --module <module>` | Writes and wires an aggregate (`--crud --http`), field, entity, value-object, domain-service, command, query, controller, worker, test or provider type; see `src/skills/scaffold` |
| `bokman format [dir]` | Formats with Prettier and puts a blank line between the steps of a function; `bokman check` fails on unformatted files when the project has a Prettier config |
| `bokman add kernel` | Adds the shared kernel and the HTTP pipeline of the API host to an existing project |
| `bokman fix structure [dir] --plan` | Proposes where every file of an older layout belongs, in `bokman.structure.json` |
| `bokman fix structure [dir]` | Applies the edited plan: moves files with Git, rewrites imports and removes barrels |
| `bokman list`, `bokman explain <BKMnnn>` | Shows the rules |

## Frontend

Setup sees a Next.js project by its `next` dependency and turns on the `BKU` rules instead of the backend ones. `bokman check` uses the ESLint version of the project.

| Command | Does |
| --- | --- |
| `bokman add ui` | Installs `bokman-ui`, the library in [src/ui](src/ui), and its styles |
| `bokman add view <name> --module <module>` | Writes a view in `src/modules/<module>/views` and exports it |
| `bokman add component <name>` | Writes a component in the library, inside this repository |
| `bokman explain <BKUnnn>` | Why a rule exists and how to fix it |

```js
import { react } from "bokman";

export default react({ root: import.meta.dirname });
```

```text
src/app/                     routes only: read the address, render a view
src/modules/<module>/
  index.ts                   the only way into the module
  views/  components/  api/  lib/
```

The library is built on [Radix](https://www.radix-ui.com/primitives) and styled with Tailwind tokens. `cd src/ui && bun install && bun run storybook` shows every component on <http://127.0.0.1:6006>. The linter enforces the files of a component:

```text
src/ui/components/<name>/
  index.ts  type.ts  <name>.tsx  <name>.stories.tsx     required
  variants.ts  context.ts  hook.ts  resolver.ts  constants.ts  scale.ts     only these, when needed
```

Screens import `bokman-ui/button`, `bokman-ui/line-chart` and so on, which is the `index.ts` of that component, its only entry point for projects and for other components. Besides these the package exports `bokman-ui/util` (`cn`) and `bokman-ui/styles.css`; every other file is private, and BKU017 reports an import of it. After a change in `src/ui`, raise its version and install it again in the project.

### UI colors

`bokman add ui` adds the Tailwind and `bokman-ui/styles.css` imports and missing palette defaults to your global CSS. If it creates `globals.css`, import it in your app layout. Run the command again after upgrading. Existing `:root` values are yours to keep. Defaults use `light-dark()` with `color-scheme: light dark`; set the scheme to `light` or `dark` to force a theme.

| Variables | Tailwind utilities |
| --- | --- |
| `--bg-background`, `--bg`, `--bg-light` | `bg-background` for pages, `bg-base` for controls and panels, `bg-light` for highlights |
| `--primary`, `--muted`, `--border` | `text-primary`, `text-muted`, `border-border` |
| `--bg-<state>`, `--text-<state>` | `bg-error text-error`, and the same pairs for `warning`, `confirmation` and `success` |

### Mobile-first UI rules

Start with the phone layout. Wrap or stack content by default, add tablet layouts at `md:` (768px) and desktop behavior at `lg:` (1024px). Fluid components need no breakpoints. Use `ui-target` on interactive controls for a minimum 44×44px hit area below desktop. Keep wide content such as tables in a local scroll container. The UI ESLint config rejects named `max-*:` breakpoint overrides.

`Sidebar` opens in a drawer below desktop. On desktop, drag its outer edge or focus the separator and press Left/Right (16px), Home (192px) or End (480px). Collapsing animates and preserves the width. Under a full-width `<Navbar sticky>` it starts below the bar on its own. The desktop sidebar is sticky and as tall as the viewport; pass `className` to change that. Give each `SidebarLink` an `icon` name, otherwise it shows a circle, and wrap your router link with `asChild` (`<SidebarLink asChild icon="box"><Link href="/stock">Stock</Link></SidebarLink>`) so that a click does not reload the page. Use `resizable={false}` for fixed sizing.

Add Storybook examples for new components and important states. To reproduce the UI workflow locally, start at the repository root:

```sh
bun install --frozen-lockfile && bun run build
cd src/ui
bun install --frozen-lockfile
bunx playwright-core install --only-shell chromium
bun run check
```

`bun run test:responsive` rebuilds Storybook and measures each story in Chromium at 320, 768 and 1024px. It checks page overflow, common visible touch targets below desktop, panel stacking, pagination and sidebar interactions. Review complex layouts visually too; these checks cannot detect every overlap or clipped label.

Use a primary color that contrasts with your surfaces: it doubles as the solid button background. Storybook previews the installer defaults from `src/ui/palette.css`.

## Configuration

```js
import bokman from "bokman";

export default bokman({ root: import.meta.dirname, architecture: "report", sonar: "report", style: "report" });
```

Each group takes `off`, `report` (warnings) or `strict` (errors, the default). Inline `eslint-disable` comments are ignored.

| Option | Meaning |
| --- | --- |
| `root` | The project folder. `modules`, `shared-kernel` and `hosts` are in its `src`, or directly in it when an older project has them there |
| `aliases` | Import prefixes, default `{ "@/": "" }`, which starts at the folder that holds `modules` |
| `irregularPlurals` | Aggregate names such as `{ person: "people" }` |
| `highRiskNames` | Extra entity property names that need a value object |
| `technicalModules` | Modules that offer one capability and hold its connection, default `persistence`, `key-value`, `caching`, `messaging`, `email`, `object-storage`. They know no business module, and only an adapter in `infrastructure` calls them, through their `api/public` |
| `ignores` | Extra ignored globs |

## Layout

```text
src/
  hosts/<host>/                           compose the modules; http/ holds the HTTP pipeline
  shared-kernel/{domain,application,modules}   modules/ holds what entry points share (http, time)
  modules/<technical module>/{api/public,infrastructure/<technology>}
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

The full list is in [src/docs/rules.md](src/docs/rules.md).

## This repository

```text
src/
  index.ts  cli.ts  pi.ts       the ESLint config, the command and the pi extension
  linter/                       reads a project: files, imports, places, rule definition
  rules/{backend,frontend,quality}/   BKM rules, BKU rules, Sonar and compiler rules
  commands/
    setup/                      setup, doctor, uninstall, clean and their components
    check/                      check, format, test, config and the .env guard
    add/                        everything bokman add writes
    structure/  refactor/  reset/
    shared/                     plan, output and context of every command
  ui/                           the bokman-ui library and its Storybook, with its own package.json
  templates/{project,database,firewall}/   files that setup and add copy
  skills/                       agent skills; bokman-rules is generated by the build
  docs/                         generated rule list
  scripts/                      the build
tests/
```

## Develop

`bun run check` runs the type check, the tests and the build. `dist` is not in Git; run `bun run build` after cloning. TypeScript 6 is bundled for parsing, so a project can use any TypeScript version.
