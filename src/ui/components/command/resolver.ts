import { RECENT, SCORES } from "./constants";
import type { CommandGroups, CommandItem } from "./type";

function scattered(text: string, token: string) {
  let from = 0;

  for (const letter of token) {
    from = text.indexOf(letter, from) + 1;

    if (from === 0) {
      return false;
    }
  }

  return true;
}

function scoreText(text: string, token: string): number {
  const at = text.indexOf(token);

  if (at === 0) {
    return SCORES.prefix;
  }

  if (at > 0) {
    return /[a-z0-9]/.test(text.charAt(at - 1)) ? SCORES.inside : SCORES.word;
  }

  return scattered(text, token) ? SCORES.scattered : 0;
}

export function matchScore(item: CommandItem, query: string): number {
  const texts = [item.label, ...(item.keywords ?? [])].map((text) => text.toLowerCase());
  const tokens = query.toLowerCase().split(" ").filter(Boolean);
  let total = 1;

  for (const token of tokens) {
    const best = Math.max(...texts.map((text, position) => scoreText(text, token) - (position ? 0.5 : 0)));

    if (best <= 0) {
      return 0;
    }

    total += best;
  }

  return total;
}

export function moveIndex(key: string, current: number, last: number, typing: boolean): number | undefined {
  const moves: Record<string, number | undefined> = {
    ArrowDown: current >= last ? 0 : current + 1,
    ArrowUp: current <= 0 ? last : current - 1,
    Home: typing ? undefined : 0,
    End: typing ? undefined : last,
  };

  const move = moves[key];

  return move === undefined ? undefined : Math.max(0, move);
}

export function openPage(items: readonly CommandItem[], path: readonly string[]) {
  const parents: CommandItem[] = [];
  let page = items;

  for (const id of path) {
    const parent = page.find((item) => item.id === id);

    if (!parent?.children) {
      break;
    }

    parents.push(parent);
    page = parent.children;
  }

  return { page, parents };
}

export function groupResults(
  items: readonly CommandItem[],
  query: string,
  recent: readonly string[] = [],
  filter = true,
): CommandGroups {
  const groups: CommandGroups = new Map();
  const searching = query.trim() !== "";
  const scores = new Map(items.map((item) => [item, filter ? matchScore(item, query) : 1]));
  const matches = items.filter((item) => (scores.get(item) ?? 0) > 0);
  const recents = searching ? [] : recent.flatMap((id) => matches.filter((item) => item.id === id));

  if (recents.length) {
    groups.set(RECENT, recents);
  }

  const rest = matches.filter((item) => !recents.includes(item));

  if (searching && filter) {
    rest.sort((left, right) => (scores.get(right) ?? 0) - (scores.get(left) ?? 0));
  }

  for (const item of rest) {
    const key = item.group ?? "";

    groups.set(key, [...(groups.get(key) ?? []), item]);
  }

  return groups;
}
