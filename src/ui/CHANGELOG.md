# bokman-ui changelog

## Unreleased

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
