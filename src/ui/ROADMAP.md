# Bokman UI roadmap

IDs are stable. Implemented means present in source, not necessarily released.
All 40 roadmap items are implemented in source. Bokman UI owns rendering, layout and interaction.
Applications own routes, brand, data fetching, copy, economic interpretation and business rules.

## Phase 0 — implemented

- F1: Shared elevation in common/elevation. Canvas → base → light runs darkest to lightest in both themes. Transparent shows the underlying surface.
- F2: Shared surface tones in common/tone: default, success, warning, error, confirmation. Alert and Toast reuse semantic styles while retaining their existing variant names (destructive maps to error).
- F3: Audit: keep global radius and component-specific sizing. Input, TextArea and selects retain base when standalone. InputGroup uses light and owns the border and focus ring. Badge uses a dot and FormMessage uses text only; neither should inherit surface styles.
- F4: Card accepts elevation. Explicit elevation wins over muted; without it muted remains light and default remains base. className can override both.

UI ESLint rejects useEffect. Prefer derived values, events and React 19 callback refs with cleanup for element subscriptions.

## P0 — application shell, controls and data

| ID | Status | Component | Acceptance |
| --- | --- | --- | --- |
| C3 | Implemented | Container | Same responsive gutters and max widths across headers and pages; logical alignment, asChild. |
| C1 | Implemented | Navbar | Brand, active links with aria-current, actions, sticky option, keyboard-accessible mobile disclosure with focus restoration. |
| C2 | Implemented | Sidebar | Desktop collapse with named icon links, external trigger, mobile Sheet drawer. |
| C4 | Implemented | InputGroup | Shared border and focus, visible label, decorative icons, prefixes, suffixes, named actions. |
| C5 | Implemented | Stat | Label, value, change and description. Direction independent of tone. |
| C6 | Implemented | Sparkline | Compact trend, accessible summary, missing data; reuse LineChart scales. |
| C7 | Implemented | SegmentedControl | Single-selection ToggleGroup for settings; use links for URLs and Tabs for panels. |
| C9 | Implemented | Command | Keyboard search, grouped results, shortcuts, navigation and empty state. Uses C17 for shortcut labels. |
| C10 | Implemented | DataTable | Compose Table and C23; sort, filter, paginate, hide columns and select rows. |
| C8 | Implemented | EmptyState | Title, description, optional illustration and action for missing or unavailable content. |

### Implemented layout

Container defaults to xl (80rem), md gutter (1/1.5/2rem at base/sm/lg) and center.
Sizes sm/md/lg/xl/full cap at 40/48/64/80rem or no cap. Gutters: none/sm/md/lg/xl.
Align: start/center/end. Use asChild with one element.

```tsx
<Container asChild>
  <main>
    <Card elevation="base">
      <Card elevation="light">Details</Card>
    </Card>
  </main>
</Container>
```

### Composition examples

Each part has its own entry point, such as `bokman-ui/navbar` and `bokman-ui/navbar-link`.
The application supplies the active route, framework link, logo and icons.
At the default 48rem breakpoint, NavbarContent switches between disclosure and inline links.
SidebarTrigger belongs inside SidebarProvider but outside the sheet. Escape restores focus.
Use distinct, meaningful icons for collapsed links. The header and footer hide when collapsed.
Place a trigger outside Sidebar only when desktop collapse is enabled, or hide it on desktop.

```tsx
<Navbar sticky elevation="base">
  <Container>
    <NavbarBrand><Logo /></NavbarBrand>
    <NavbarContent>
      <NavbarLink href="/macro" active>Macro</NavbarLink>
      <NavbarLink asChild><Link href="/pricing">Pricing</Link></NavbarLink>
    </NavbarContent>
    <NavbarActions>
      <NavbarLink href="/login" variant="ghost">Log in</NavbarLink>
      <NavbarLink href="/signup" variant="solid">Join for free</NavbarLink>
    </NavbarActions>
  </Container>
</Navbar>

<SidebarProvider>
  <Sidebar collapsible elevation="base">
    <SidebarHeader><Logo /></SidebarHeader>
    <SidebarContent>
      <SidebarGroup label="Workspace">
        <SidebarLink href="/" icon={Home} active>Overview</SidebarLink>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter><UserMenu /></SidebarFooter>
  </Sidebar>
  <main><SidebarTrigger /><PageContent /></main>
</SidebarProvider>

<Label htmlFor="email">Email address</Label>
<InputGroup>
  <InputGroupAddon><Mail aria-hidden="true" /></InputGroupAddon>
  <Input id="email" type="email" autoComplete="email" />
  <InputGroupAction type="submit" aria-label="Continue"><ArrowRight aria-hidden="true" /></InputGroupAction>
</InputGroup>

<Stat>
  <StatLabel>U.S. inflation</StatLabel>
  <StatValue>2.90%</StatValue>
  <StatChange direction="down" tone="success">0.20 pp</StatChange>
  <StatDescription>Previous: 3.10%</StatDescription>
</Stat>
<Sparkline data={history} label="U.S. inflation over the past year" />

<SegmentedControl aria-label="Chart range" value={range} onValueChange={setRange}>
  <SegmentedControlItem value="1m">1M</SegmentedControlItem>
  <SegmentedControlItem value="1y">1Y</SegmentedControlItem>
</SegmentedControl>
```

### Data and actions

Use stable unique IDs for command items and rows. Command filters labels and supports arrows and Enter.
Shortcuts are hints; applications register global key bindings and implement navigation in `action` or `onItemSelect`.
DataTable filters client-side across the supplied columns, including hidden ones. It sorts numbers numerically,
paginates after filtering, and returns row IDs via `onSelectionChange`. Page numbers start at 1.

```tsx
<Command label="Find" items={[{ id: "open", label: "Open", group: "File", shortcut: "⌘ O", action: openFile }]} />
<DataTable
  label="Results"
  columns={[{ key: "name", label: "Name" }, { key: "value", label: "Value" }]}
  rows={[{ id: "row-1", name: "Sample", value: -2.5 }]}
  onSelectionChange={setSelection}
/>
```

## P1 — implemented

| ID | Component | Acceptance |
| --- | --- | --- |
| C11 | Combobox | Searchable single selection. |
| C12 | MultiSelect | Multiple removable choices. |
| C13 | DatePicker | Keyboard, typed date and calendar. |
| C14 | DateRangePicker | Presets and range validation. |
| C15 | InputOTP | Paste and one-time-code autofill. |
| C16 | PasswordInput | Named visibility toggle and validation feedback. |
| C17 | Kbd | Shortcut labels such as ⌘ K or Ctrl K. |
| C18 | HoverCard | Previews on focus and hover. |
| C19 | ResizablePanel | Minimum sizes and keyboard resizing. |
| C20 | Timeline | Ordered events, releases and revisions. |
| C21 | Banner | Application notices with optional actions. |
| C22 | Stepper | Progress through multi-step workflows. |
| C23 | Pagination extensions | Add page size and total count to existing Pagination. |
| C24 | CopyButton | Clipboard success and failure feedback. |

Use `{ id, label }` options with Combobox and MultiSelect. Their values are a single ID and an array of IDs respectively.
DatePicker, DateRangePicker and TimePicker are custom: a typed, segmented field in the order of the `locale`, with a Calendar or time list in a popover. Values are ISO strings (`2026-03-18`, `14:30`).
DateRangePicker accepts ISO date strings via `{ start, end }`; use the same shape for preset values.
InputOTP is exported from `bokman-ui/input-otp`. It accepts digits, including pasted codes, and defaults to six places.
ResizablePanel sizes are percentages of the available width. Arrow keys move by one point and Home/End select the bounds.
Stepper's current index starts at zero.

## P2 — implemented

AreaChart uses the LineChart date series and formatting API. Supply chronologically ordered points.
Sparkline accepts a numeric array. BarChart takes `{ label, value }` entries; StackedBarChart takes
`{ label, values: { [seriesName]: number } }` and stacks gains separately from losses.
ScatterChart takes numeric `{ x, y }` pairs with optional labels. Select points or bars with the arrow keys.
ChartTooltip shows the inspected reading and ChartLegend toggles named series.
Heatmap uses column labels and rows of `{ label, values }`; null readings display as unavailable.

| ID | Component | Acceptance |
| --- | --- | --- |
| C25 | AreaChart | Long-term trends. |
| C26 | BarChart | Periodic gains and losses. |
| C27 | StackedBarChart | Contributions to a total. |
| C28 | ScatterChart | Relationships between indicators. |
| C29 | Heatmap | Comparisons and correlation matrices. |
| C30 | RangeBar | Text labels for interval, references and reading; clamp the marker, retain the true value and announce above/below range. |
| C31 | ChartLegend | Toggle and identify series without color alone. |
| C32 | ChartTooltip | Dates, units and values across series. |

## P3 — data-intensive applications, implemented

| ID | Component | Acceptance |
| --- | --- | --- |
| C33 | StatusIndicator | A word next to a tone dot; `busy` announces work in progress. |
| C34 | RelativeTime | Past and future moments against the clock, with the exact time in `title` and `dateTime`. |
| C35 | DataGrid | Sort by several columns, filter per column, pin, resize, reorder, hide and group columns; virtual rows, detail rows, keyboard cells, selection with bulk actions, saved views and CSV export. |
| C36 | Command extensions | Fuzzy search over labels and keywords, application-owned search with a loading state, nested pages, recent items, custom rows, a preview panel and a footer. |
| C37 | LineChart extensions | Gaps for missing readings, reference lines, event markers, shaded periods and a visible date range. |
| C38 | ChartSync | Charts inside it read the same date on hover and with the arrow keys. |
| C39 | ChartBrush | Two slider thumbs over an overview line choose a date range. |
| C40 | FilterBar | Add and remove conditions per field; `matchFilters` applies them to rows. |

### Freshness

Use StatusIndicator for the state and RelativeTime for when it was reached. The application decides the tone and which
moment a label names: the observation period, the release, the last fetch and the next refresh are different facts.
RelativeTime refreshes its label every 30 seconds; pass `now` for a fixed clock or `live={false}` to stop.

```tsx
<StatusIndicator tone="success">Updated</StatusIndicator>
<StatusIndicator busy>Fetching</StatusIndicator>
<RelativeTime date={lastFetchedAt} />
<RelativeTime date={nextRefreshAt} />
```

### DataGrid

DataGrid adds `@tanstack/react-table` and `@tanstack/react-virtual`. DataTable stays the choice for short, paged lists.
Keep `columns` and `rows` stable between renders, in module scope, state or `useMemo`. Rows need a unique `id`.
Columns are 160px wide unless `width` says otherwise, and the grid scrolls inside its own `height` (480px by default).

| Column option | Effect |
| --- | --- |
| `pin` | Keeps the column at the start while the grid scrolls sideways. |
| `filter` | Adds a filter box. Text matches anywhere; numbers also accept `>3`, `<=2`, `=5` and `1..5`. |
| `group` | Offers the column under Columns → Group by. |
| `tone` | Colors the cell by row: `default`, `success`, `warning`, `error` or `confirmation`. The application decides what is good. |
| `align`, `render`, `sortable` | End-align numbers, draw a custom cell, or switch sorting off. |

Click a heading to sort and Shift-click to add a second column. Drag a heading's edge, or focus it and press Left or Right,
to resize. In the body the arrow keys, Home, End, Page Up and Page Down move between cells; Enter opens a group, calls
`onRowOpen` or toggles `renderDetail`; Space selects the row. Export CSV writes the visible columns of every filtered row.

A view is plain JSON: `{ query, sort, filters, hidden, order, widths, groupBy }`. Store what `onViewChange` gives you and
pass it back as `view` or `defaultView`; unknown column keys are ignored.

```tsx
<DataGrid
  label="Indicators"
  columns={columns}
  rows={rows}
  selectable
  defaultView={{ sort: [{ key: "latest", direction: "descending" }], groupBy: ["category"] }}
  onViewChange={saveView}
  bulkActions={(ids) => <Button onClick={() => compare(ids)}>Compare {ids.length}</Button>}
  renderDetail={(row) => <IndicatorNotes id={row.id} />}
/>
```

### Command palette

Search splits the query into words; each must match the label or a keyword, in order of closeness: start, word start,
inside, then scattered letters. For server search pass `filter={false}`, fetch in `onSearch` and set `loading`.
An item with `children` opens a page; Backspace in an empty field or the back button returns. `recent` takes item IDs
and lists them first while the field is empty. `onItemSelect` receives `{ modifier }`, true with ⌘ or Ctrl held.
The application still registers global shortcuts and stores recent items.

```tsx
<Command
  label="Search indicators, countries and actions"
  items={[{ id: "id-cpi", label: "Indonesia Consumer Price Index", group: "Indicators", keywords: ["inflation"] }]}
  recent={recentIds}
  preview={(item) => <IndicatorPreview id={item.id} />}
  onItemSelect={(item, { modifier }) => open(item.id, modifier)}
/>
```

### Time series

A point with `value: null` breaks the line and reads "No data". `references` draw labelled horizontal lines and widen
the value axis to include them; `markers` label a date; `periods` shade a span of dates; `range` limits the visible dates.
Wrap charts in ChartSync to share the inspected date. ChartBrush emits `{ start, end }` for `range`.

```tsx
<ChartSync>
  <LineChart label="Inflation" series={inflation} range={range} references={[{ label: "Target", value: 2 }]} formatValue={percent} />
  <LineChart label="Policy rate" series={rate} range={range} stepped formatValue={percent} />
</ChartSync>
<ChartBrush label="Visible period" points={inflation[0].points} range={range} onRangeChange={setRange} />
```

### Filters

FilterBar holds `{ id, field, operator, value, to }` conditions. Text fields offer contains, is, is not and is empty;
number fields add greater than, less than and between; select fields choose from `options`.

```tsx
<FilterBar fields={fields} value={filters} onValueChange={setFilters} count={visible.length} />
const visible = rows.filter((row) => matchFilters(row, filters));
```

## Acceptance for each component

- Check light and dark contrast, visible keyboard focus, accessible names and non-color status cues.
- Check narrow and wide layouts without horizontal overflow or unreachable actions.
- Include Storybook examples for variants, interactions and relevant empty states.
- Reuse existing primitives before adding dependencies. Keep product-specific compositions in the application.
- From src/ui after building the root package: bun test, bun run typecheck, bunx eslint . and bun run build:storybook.
