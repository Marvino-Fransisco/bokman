---
name: bokman-frontend
description: Decide where React and Next.js code belongs, create components, views and modules, and fix a BKU violation. Use before writing or changing frontend code.
---

# bokman-frontend

## Where code goes

| What | Where |
| --- | --- |
| Route | `src/app/**/page.tsx`: renders one view, no hooks, no requests |
| Screen | `src/modules/<module>/views/<name>-view.tsx` |
| Part of a screen | `src/modules/<module>/components/<name>.tsx` |
| Request and its types | `src/modules/<module>/api/` |
| State logic | `src/modules/<module>/hooks/use-<name>.ts` |
| What other modules may use | `src/modules/<module>/index.ts` |
| Control or layout every app can use | the UI library, `bokman-ui` |

## The UI library

`bokman-ui` is the `src/ui` folder of bokman. `bokman add ui` installs it in an app; `import { Button } from "bokman-ui/button"` uses it. Look there before you write a control.

`bokman-ui/<name>` is the `index.ts` of a component and the only way in, for apps and for other components. Every other file is private: apps use the API they are given and never import or change the inside.

Parts that belong together are separate components that share a context: `Accordion` > `AccordionItem` > `AccordionTrigger` + `AccordionContent`, `ToggleGroup` > `ToggleGroupItem`, `Table` > `TableHeader`/`TableBody` > `TableRow` > `TableHead`/`TableCell`.

A component is a folder:

| File | Holds |
| --- | --- |
| `<name>.tsx` | the component: `forwardRef`, `cn`, `displayName` |
| `type.ts` | `<Name>Props` |
| `variants.ts` | the `cva` call |
| `index.ts` | the one entry point: named exports of the component, its props and what others need, never `export *`; other components import `../<name>`, never its files |
| `<name>.stories.tsx` | one story per variant and state |
| `context.ts`, `hook.ts` | when parts share state: `createContext` in `context.ts`, the one `useContext` in `hook.ts`, the value type in `type.ts` |
| `resolver.ts`, `constants.ts`, `scale.ts` | only when needed |

There are no other files and no folders inside; the linter reports them.

Behaviour such as focus, keyboard control and positioning comes from `radix-ui`; do not write it by hand. Only the library imports Radix. Controls are the library's own, including `Select`, `DatePicker` and `TimePicker`; the only native control is the text `Input` (`Input`, `TextArea`). `bun run storybook` in the library shows every component.

Every control has a hover, pressed, focus and disabled look. `ui-press` gives a clickable element its transition and press; overlays use `animate-ui-pop-in` and `data-[state=closed]:animate-ui-pop-out`. Both live in `styles.css`, stay under 300 ms and stop moving with reduced motion; add a new animation only when these do not fit. Nothing appears, disappears or moves in one frame: a hover color has `transition-colors`, a part that hides fades, and an active mark that moves between items slides with `useIndicator` and `indicatorVariants` from `common/indicator`.

Layers: sticky parts inside content 10 and 20, `Sidebar` 30, sticky `Navbar` 40, overlays 50, toasts 100. Controls share the heights of `common/control` (32, 36, 40 px); a wrapper around controls has the same outer height. `bun run test:responsive` measures both, so add a new control to the `ControlHeights` story of Button.

`bokman add component <name>` in the library and `bokman add view <name> --module <module>` in an app write these files.

## Rules

- Server components first: `"use client"` only in files with hooks, event handlers or Radix, as low in the tree as possible.
- Colors are tokens (`bg-muted`, `text-success`), never `bg-gray-500` or a hex value.
- Keep shared library files in `common/<name>/` by concern, e.g. `common/radius/variants.ts` and `common/radius/type.ts`. Do not put files directly under `common/`.
- Corners default to square. Set `--ui-radius` once on `:root` for a site-wide radius (e.g. `0.375rem`). For exceptions use the component `radius` prop (`default`, `none`, `sm`, `md`, `lg`, `xl`, `full`) instead of `rounded-*` classes on screens.
- Status is shown with a word next to the color.
- After a change run `bokman check` and the build. `bokman explain BKU005` explains a rule; never disable one.
