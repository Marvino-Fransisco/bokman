# bokman-ui changelog

## Unreleased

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
