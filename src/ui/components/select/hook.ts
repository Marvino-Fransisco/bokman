import { useRef, useState } from "react";
import { NAVIGATION_KEYS } from "./constants";
import { edgeEnabled, filterOptions, nextEnabled, startingWith } from "./resolver";
import type { SelectNavigationOptions, SelectOption, SelectSearchOptions, SelectStatus } from "./type";

export function useSelectSearch({ options, onSearch, debounce }: SelectSearchOptions) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<readonly SelectOption[]>();
  const [status, setStatus] = useState<SelectStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const request = useRef<AbortController>(undefined);

  function cancel() {
    clearTimeout(timer.current);
    request.current?.abort();
  }

  async function runAsync(text: string) {
    const controller = new AbortController();

    request.current = controller;

    try {
      const result = await onSearch!(text, { signal: controller.signal });

      if (!controller.signal.aborted) {
        setFound(result);
        setStatus("idle");
      }
    } catch {
      if (!controller.signal.aborted) {
        setStatus("error");
      }
    }
  }

  function search(text: string, wait = debounce) {
    setQuery(text);

    if (!onSearch) {
      return;
    }

    cancel();
    setStatus("loading");
    timer.current = setTimeout(() => void runAsync(text), Math.max(0, wait));
  }

  return {
    query,
    status,
    items: onSearch ? (found ?? options) : filterOptions(options, query),
    known: [...options, ...(found ?? [])],
    search,
    start: () => search("", 0),
    stop() {
      cancel();
      setQuery("");
      setStatus("idle");
    },
    watch: () => cancel,
  };
}

export function useSelectNavigation({ items, typeahead, onPick }: SelectNavigationOptions) {
  const [active, setActive] = useState(-1);
  const current = active >= 0 && active < items.length ? active : -1;

  function move(key: string) {
    const targets: Record<string, () => number> = {
      ArrowDown: () => nextEnabled(items, current, 1),
      ArrowUp: () => nextEnabled(items, current < 0 ? 0 : current, -1),
      Home: () => edgeEnabled(items, false),
      End: () => edgeEnabled(items, true),
    };

    setActive(targets[key]!());
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const option = items[current];

    if (NAVIGATION_KEYS.includes(event.key) && items.length > 0) {
      event.preventDefault();
      move(event.key);
    } else if (event.key === "Enter" && option && !option.disabled) {
      event.preventDefault();
      onPick(option);
    } else if (typeahead && event.key.length === 1 && event.key !== " ") {
      setActive(startingWith(items, event.key, current));
    }
  }

  return { active: current, setActive, onKeyDown };
}
