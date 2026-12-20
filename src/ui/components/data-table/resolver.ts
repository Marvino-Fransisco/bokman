import type { DataRow } from "./type";

const collator = new Intl.Collator(undefined, { numeric: true });

export function compareCells(left: DataRow[string], right: DataRow[string]) {
  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }

  return collator.compare(String(left ?? ""), String(right ?? ""));
}
