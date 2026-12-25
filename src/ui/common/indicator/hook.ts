import { useCallback, type ForwardedRef } from "react";

function assign<T>(forwarded: ForwardedRef<T> | undefined, value: T | null) {
  if (typeof forwarded === "function") {
    forwarded(value);
  } else if (forwarded) {
    forwarded.current = value;
  }
}

function place(list: HTMLElement, active: HTMLElement) {
  list.style.setProperty("--indicator-x", `${active.offsetLeft}px`);
  list.style.setProperty("--indicator-y", `${active.offsetTop}px`);
  list.style.setProperty("--indicator-w", `${active.offsetWidth}px`);
  list.style.setProperty("--indicator-h", `${active.offsetHeight}px`);
  list.style.setProperty("--indicator-r", getComputedStyle(active).borderRadius);

  if (!list.dataset.indicator) {
    list.dataset.indicator = "placed";

    requestAnimationFrame(() => {
      if (list.dataset.indicator) {
        list.dataset.indicator = "ready";
      }
    });
  }
}

export function useIndicator<T extends HTMLElement>(selector: string, forwarded?: ForwardedRef<T>) {
  return useCallback(
    (list: T | null) => {
      assign(forwarded, list);

      if (!list) {
        return;
      }

      const measure = () => {
        const active = list.querySelector<HTMLElement>(selector);

        if (active) {
          place(list, active);
        } else {
          delete list.dataset.indicator;
        }

        return active;
      };

      const sizes = new ResizeObserver(measure);

      const track = () => {
        const active = measure();

        sizes.disconnect();
        sizes.observe(list);

        if (active) {
          sizes.observe(active);
        }
      };

      const changes = new MutationObserver(track);

      track();

      changes.observe(list, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["data-state", "aria-current"],
      });

      return () => {
        sizes.disconnect();
        changes.disconnect();
        assign(forwarded, null);
      };
    },
    [selector, forwarded],
  );
}
