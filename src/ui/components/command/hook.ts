import { useState, type KeyboardEvent } from "react";
import { groupResults, moveIndex, openPage } from "./resolver";
import type { CommandItem, CommandOptions } from "./type";

export function useCommand({ items, onItemSelect, onSearch, filter, recent }: CommandOptions) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [path, setPath] = useState<readonly string[]>([]);
  const { page, parents } = openPage(items, path);
  const groups = groupResults(page, query, parents.length ? [] : recent, filter);
  const results = Array.from(groups.values()).flat();
  const last = results.length - 1;
  const active = results[Math.min(index, last)];

  const search = (text: string) => {
    setQuery(text);
    setIndex(0);
    onSearch?.(text);
  };

  const open = (next: readonly string[]) => {
    setPath(next);
    search("");
  };

  const choose = (item: CommandItem, modifier: boolean) => {
    if (item.children) {
      open([...parents.map((parent) => parent.id), item.id]);

      return;
    }

    item.action?.();
    onItemSelect?.(item, { modifier });
  };

  const back = () => open(parents.slice(0, -1).map((parent) => parent.id));

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const move = moveIndex(event.key, Math.min(index, last), last, query !== "");
    const editing = event.key === "Backspace" && (query !== "" || parents.length === 0);

    if (event.nativeEvent.isComposing || editing) {
      return;
    }

    if (move !== undefined) {
      event.preventDefault();
      setIndex(move);
    } else if (event.key === "Enter" && active) {
      event.preventDefault();
      choose(active, event.metaKey || event.ctrlKey);
    } else if (event.key === "Backspace") {
      event.preventDefault();
      back();
    }
  }

  return { query, search, groups, results, active, parents, choose, back, onKeyDown };
}
