# bokman-ui changelog

## Unreleased

### Icons

- `Icon` is the library's own icon set: `<Icon name="calendar" />`. Every icon is one path on a 24 grid with a 2 px stroke, square caps and mitred corners. `ICON_NAMES` lists them. The library no longer depends on `lucide-react`.

### One height for every control

- Button, Input, Select, Toggle, the date and time fields and the pagination buttons share three heights: `sm` 32 px, `md` 36 px (default) and `lg` 40 px. Button adds `icon-sm` and `icon-lg`.

### Loading skeletons

- Components take `loading`. The component keeps its size, hides its content, shimmers, and is marked `aria-busy` and `inert`. Popover, Dialog, Sheet, HoverCard and DropdownMenu show skeleton lines in place of their content; DataTable shows skeleton rows (`loadingRows`); Breadcrumb shows skeleton items (`loadingItems`).
- `SkeletonText` draws a paragraph of skeleton lines. `Skeleton` now shimmers like the rest.

### Select

- Select is a custom listbox with a search field. Turn the field off with `searchable={false}`.
- `onSearch(query, { signal })` loads options from your server. Calls are debounced by 300 ms (`debounce` changes it) and an outdated request is aborted through `signal`.
- New: `clearable`, `description` and `keywords` on an option, `emptyMessage`, `errorMessage`, `searchPlaceholder`.

### Dates and times

- No browser date or time control is used any more. `DateField` and `TimeField` are typed segment by segment (digits, arrow keys, Backspace), in the order of the `locale`.
- `Calendar` picks a day or a range (`mode="range"`), shows one or two months, moves with the arrow keys and Page Up/Down, and has month and year screens. `min`, `max` and `isDateDisabled` limit it.
- `DatePicker` and `TimePicker` have four variants: `field` (typed field with a popover), `button`, `icon` and `inline`. `DateRangePicker` has `field`, `button` and `inline`, and presets sit beside the calendar.
- `SegmentedInput` is the field they are built on.

### Breadcrumb

- `BreadcrumbItem` takes `open`: `"same-tab"` (default), `"new-tab"` or `"both"` (opens a new tab and also navigates here). `onNavigate` hands the navigation to your router.
- `menu` turns an item into a link with a dropdown of sibling pages; each entry has its own `href`, `open`, `icon` or `onSelect`. `icon` puts an icon before the label.

### Table header menu

- `TableHead` takes `menu`. The header then opens a menu with a filter field, sort ascending and descending, clear, hide column and your own `menuItems`. Without `menu` it is the plain header as before.
- `DataTable` uses the menu on every column. Turn it off for the table with `columnMenu={false}` or for one column with `menu: false`; `sortable`, `filterable` and `hideable` switch single entries.

### Sidebar

- Double-click the resize edge (or press Enter on it) to return to the default width. `defaultWidth` sets that width and `onWidthChange` reports changes.
- The desktop sidebar fills the viewport height and stays in place while the page scrolls (`sticky top-0 h-dvh`). Override with `className` when it sits below a fixed header, for example `top-14 h-[calc(100dvh-3.5rem)]`.
- Collapsing and expanding animates the width. Labels, the header and the footer fade instead of vanishing, links keep their place, and long labels are cut with an ellipsis.
- Below a full-width `<Navbar sticky>` the sidebar starts under the bar by itself (the bar publishes its height as `--ui-sticky-top`). Set `--sidebar-top` to place it yourself. The sidebar is on layer 30, below the sticky navbar (40) and overlays (50).

### Sidebar links with a router

- `SidebarLink` takes `asChild`, so a framework link keeps client-side navigation: `<SidebarLink asChild icon="box" active={active}><Link href="/stock">Stock</Link></SidebarLink>`. A plain `href` reloads the page, which also resets the collapsed state.
- Collapsed, the header, footer and group labels shrink away and the icons close up into one list; the active mark follows.

### Motion

- The active mark slides between items in `Tabs`, `SegmentedControl`, `SidebarContent` and `NavbarContent` instead of jumping.
- Checkbox and radio marks animate out as well as in. Menu items, command options, the breadcrumb menu button and the Select clear button fade their hover colors.
- The mobile navbar menu fades in and out. Filter chips and MultiSelect chips pop in.

### SegmentedControl

- It is now as high as a Button of the same `size` (32, 36 or 40 px); before it was 10 px higher.

### Checks

- Rule `BKU019`: a story file imports its component from `"."`, sets `component` on the default export and exports at least one story.
- `bun run test:responsive` measures control heights at 1024 px: an element with a control height class must render at that height, and every child of `[data-control-row="36"]` must be exactly that high. The Button story `ControlHeights` lines up every control in the three sizes.

### More icons

- `bag`, `cart`, `percent`, `receipt`, `store`, `truck` and `wallet`. `SidebarLink` shows `circle` until you pass `icon`.

### Upgrading

- **`NativeSelect`, `NativeOption` and `NativeOptionGroup` are no longer used by the library**; use `Select` with `options`. Rule BKU006 now points `<select>` to `Select`.
- **`DatePicker` is no longer an `<input type="date">`.** It takes `value`, `defaultValue` and `onValueChange` with an ISO date string (`"2026-03-18"`) instead of `onChange` with an event. `name` still submits the ISO date with a form.
- **`Select` no longer forwards Radix Select props**; `value`, `defaultValue`, `onValueChange`, `name`, `required` and `options` are unchanged. It now has a search field by default.
- `SidebarLink`'s `icon` also takes an icon name. Replace `lucide-react` icons with `Icon`, or add `lucide-react` to your own project if you keep using it.
- Default heights changed slightly for Input, Select, Toggle and Button so that they line up.

### Data-intensive screens

- `DataGrid` is a new grid for long tables: sort by several columns, filter each column, pin, resize, reorder, hide and group columns, open detail rows, select rows for bulk actions, move between cells with the keyboard and export CSV. Only the rows near the viewport are rendered. A view is plain JSON you can store and restore. `DataTable` is unchanged.
- `FilterBar` builds conditions per field (is, is not, contains, greater than, less than, between, is empty) and `matchFilters` applies them to your rows.
- `StatusIndicator` shows a state as a word with a tone dot, and `RelativeTime` shows a moment as "2 minutes ago" or "in 12 minutes" and keeps it current.

### Command

- Search is now fuzzy and also reads `keywords`, so "indonesia inflation" finds "Indonesia Consumer Price Index". Closer matches come first.
- New: `onSearch`, `filter={false}` and `loading` for server search; `children` for nested pages; `recent`; `description` and `icon`; `renderItem`, `preview` and `footer`.
- `onItemSelect` receives a second argument, `{ modifier }`, which is true when ⌘ or Ctrl was held.

### Charts

- `LineChart` and `AreaChart` break the line at a point whose `value` is `null` instead of drawing zero.
- New on both: `references` (labelled horizontal lines), `markers` (labelled dates), `periods` (shaded spans) and `range` (visible dates).
- `ChartSync` makes the charts inside it read the same date. `ChartBrush` picks a date range with two slider thumbs.

### Upgrading

Run `bokman add ui` and reinstall: the library now depends on `@tanstack/react-table` and `@tanstack/react-virtual`.

**Command search now matches scattered letters too**, so a query can return more items than before. `LineChartPoint["value"]` is now `number | null`; code that reads points back from that type must handle `null`.

### Fixes

- `Table` no longer makes the page scroll sideways when a header holds a visually hidden label such as `sr-only`. The label now stays inside the table's own scroll area.

## 0.7.0 — Mobile-first layouts and a resizable sidebar

### Phones and tablets

- Below 768px, `ResizablePanel` stacks its panes and `Pagination` shows the current page with Previous and Next controls. At 768px, the horizontal split and full page navigation return.
- Below 1024px, common controls such as `Button`, `Input`, `Select` and `Toggle` have a minimum 44 × 44px touch target. Checkboxes, radio buttons and switches keep their compact visuals inside a larger hit area.
- `Popover` now fits the available viewport space and scrolls internally when needed.

### Desktop sidebar

At 1024px and above, drag the expanded sidebar’s outer edge to adjust its width. It starts at 256px and remembers the chosen width when collapsed and reopened. Keyboard users can focus the separator and press Left or Right to resize in 16px steps, Home for 192px or End for 480px.

### Upgrading from 0.6.0

**The sidebar now stays in a drawer until 1024px, up from 768px.** Keep `SidebarTrigger` accessible on tablets. If your layout reserves a fixed width, use `<Sidebar resizable={false}>` to disable desktop resizing. Review dense toolbars and forms for wrapping with the larger touch targets.

### For library contributors

Storybook includes phone, tablet and desktop presets. Run `bun run check` in `src/ui` to run the same checks as CI. Chromium checks every story at 320, 768 and 1024px for page overflow, measures common touch targets below desktop and tests sidebar interactions. The library ESLint config rejects named `max-*:` breakpoint overrides. Consumer lint rules are unchanged.

## 0.6.0 — bundled with Bokman 0.4.0

### Layout and controls

- Build responsive layouts with Container, Navbar and Sidebar. Navigation supports active links, a mobile disclosure and a Sheet drawer.
- Use Button's `link` variant for underlined text. Card now accepts `elevation`: `background`, `base`, `light` or `transparent`.
- Compose forms with InputGroup, Combobox, MultiSelect, DatePicker, DateRangePicker, InputOTP and PasswordInput. Date entry uses the browser's native calendar.
- Add keyboard search with Command and Kbd. SegmentedControl, HoverCard, ResizablePanel, Stepper, Timeline, Banner, CopyButton and EmptyState cover common interactions and feedback.

### Data and charts

- DataTable supports client-side filtering, numeric sorting, column visibility, selection and pagination. Pagination now accepts total results and page-size controls.
- Show measurements with Stat, Sparkline and RangeBar. Direction and semantic tone are independent. Out-of-range readings retain their true value.
- Added AreaChart, BarChart, StackedBarChart, ScatterChart, Heatmap, ChartLegend and ChartTooltip. LineChart now shares formatting and rendering helpers with the new charts.

### Upgrading from 0.5.0

Update the local CLI and run `bokman add ui` in the consuming Next.js project, then reinstall dependencies. Each component has its own entry point, such as `bokman-ui/navbar`. See the [roadmap and examples](ROADMAP.md) for all 32 additions and extensions.

The default light palette now places the canvas below base and light surfaces and uses a darker success text color. Existing application overrides are preserved. Check contrast if you maintain a custom palette.

For library contributors, Bokman UI's ESLint configuration rejects React `useEffect`. LineChart now subscribes to size changes through a React 19 callback ref with cleanup. Consumer lint rules are unchanged.

### Light and dark colors

Bokman UI and Storybook now use the same 14 color tokens. Your app owns the values in `globals.css`; `bokman-ui/styles.css` provides the Tailwind utilities. The defaults follow the system theme through `light-dark()`.

Run `bokman add ui` again to add missing imports and defaults without replacing existing `:root` values. If the command creates `globals.css`, import it in your app layout.

| Before | Now |
| --- | --- |
| `bg-card`, `bg-popover` | `bg-base` for panels and controls; keep `bg-background` for the page |
| `bg-accent`, `bg-muted` | `bg-light` for highlights |
| `text-foreground`, `text-muted-foreground` | `text-primary`, `text-muted` |
| `border-input`, `ring-ring` | `border-border`, `ring-primary` |
| `bg-destructive`, `text-destructive` | `bg-error`, `text-error` |

Check your existing `--muted` value: it now colors secondary text instead of a surface. Error, warning, confirmation and success each have separate background and text colors. The `destructive` component variant still works.

### Tooltip placement

Tooltips switch from below to above the trigger when space runs out, and vice versa. While open, they realign to the left or right edge as the trigger moves across the viewport. On narrow screens, text wraps to keep the tooltip inside the viewport.

## 0.5.0

### Upgrading from 0.4.0

**Corners are now square by default.** Components that previously had their own rounding now share a site-wide default. To use rounded corners across your app, set `--ui-radius` in your global stylesheet:

```css
:root {
  --ui-radius: 0.375rem;
}
```

Override the site default on individual components with the `radius` prop. For example, use `<Avatar name="Sam" radius="full" />` to keep an avatar circular. Available values are `default`, `none`, `sm`, `md`, `lg`, `xl`, and `full`.

### Tooltip placement

Tooltips now open below the trigger by default. They align to its start edge when there is more room on the right and its end edge when there is more room on the left. Radix still adjusts placement to avoid collisions. To keep the previous placement, pass `side="top" align="center"`.

### For library contributors

Bokman rule `BKU018` requires shared UI files to live directly inside a named folder under `common/`. The shared radius options and types live in `common/radius/`.
