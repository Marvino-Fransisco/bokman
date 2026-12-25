import { useCallback, type ForwardedRef } from "react";

const SLIDE = 300;
const LAYOUT = /^(height|width|padding|margin|grid-template)/;
const isLayout = (event: TransitionEvent) => !event.pseudoElement && LAYOUT.test(event.propertyName);

function assign<T>(forwarded: ForwardedRef<T> | undefined, value: T | null) {
  if (typeof forwarded === "function") {
    forwarded(value);
  } else if (forwarded) {
    forwarded.current = value;
  }
}

function place(list: HTMLElement, selector: string) {
  const active = list.querySelector<HTMLElement>(selector);

  if (!active) {
    delete list.dataset.indicator;

    return null;
  }

  list.style.setProperty("--indicator-x", `${active.offsetLeft}px`);
  list.style.setProperty("--indicator-y", `${active.offsetTop}px`);
  list.style.setProperty("--indicator-w", `${active.offsetWidth}px`);
  list.style.setProperty("--indicator-h", `${active.offsetHeight}px`);
  list.style.setProperty("--indicator-r", getComputedStyle(active).borderRadius);

  list.dataset.indicator ??= "placed";

  return active;
}

function followLayout(list: HTMLElement, measure: () => void) {
  let moving = 0;

  const follow = () => {
    measure();

    if (moving > 0) {
      requestAnimationFrame(follow);
    }
  };

  const begin = (event: TransitionEvent) => {
    moving += isLayout(event) ? 1 : 0;

    if (isLayout(event) && moving === 1) {
      requestAnimationFrame(follow);
    }
  };

  const end = (event: TransitionEvent) => {
    moving = Math.max(0, moving - (isLayout(event) ? 1 : 0));
  };

  list.addEventListener("transitionrun", begin);
  list.addEventListener("transitionend", end);
  list.addEventListener("transitioncancel", end);

  return () => {
    list.removeEventListener("transitionrun", begin);
    list.removeEventListener("transitionend", end);
    list.removeEventListener("transitioncancel", end);
  };
}

function watch(list: HTMLElement, selector: string) {
  const measure = () => place(list, selector);
  const sizes = new ResizeObserver(measure);

  let current: HTMLElement | null = null;
  let timer = 0;

  const rest = () => {
    list.dataset.indicator = list.dataset.indicator && "placed";
  };

  const track = () => {
    const next = list.querySelector<HTMLElement>(selector);

    if (current && next && next !== current && list.dataset.indicator) {
      list.dataset.indicator = "ready";
      clearTimeout(timer);
      timer = window.setTimeout(rest, SLIDE);
    }

    current = next;

    const active = measure();

    sizes.disconnect();
    sizes.observe(list);

    if (active) {
      sizes.observe(active);
    }
  };

  const changes = new MutationObserver(track);
  const stop = followLayout(list, measure);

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
    clearTimeout(timer);
    stop();
  };
}

export function useIndicator<T extends HTMLElement>(selector: string, forwarded?: ForwardedRef<T>) {
  return useCallback(
    (list: T | null) => {
      assign(forwarded, list);

      if (!list) {
        return;
      }

      const stop = watch(list, selector);

      return () => {
        stop();
        assign(forwarded, null);
      };
    },
    [selector, forwarded],
  );
}
