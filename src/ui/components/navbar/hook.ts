import { useCallback, type ForwardedRef } from "react";

const STICKY_TOP = "--ui-sticky-top";

function assign<T>(forwarded: ForwardedRef<T>, value: T | null) {
  if (typeof forwarded === "function") {
    forwarded(value);
  } else if (forwarded) {
    forwarded.current = value;
  }
}

export function useStickyTop(sticky: boolean, forwarded: ForwardedRef<HTMLElement>) {
  return useCallback(
    (bar: HTMLElement | null) => {
      assign(forwarded, bar);

      if (!bar || !sticky) {
        return;
      }

      const page = document.documentElement;

      const sizes = new ResizeObserver(() => {
        if (bar.offsetWidth >= page.clientWidth - 1) {
          page.style.setProperty(STICKY_TOP, `${bar.offsetHeight}px`);
        } else {
          page.style.removeProperty(STICKY_TOP);
        }
      });

      sizes.observe(bar);
      sizes.observe(page);

      return () => {
        sizes.disconnect();
        page.style.removeProperty(STICKY_TOP);
        assign(forwarded, null);
      };
    },
    [sticky, forwarded],
  );
}
