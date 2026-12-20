# bokman-ui changelog

## Unreleased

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
