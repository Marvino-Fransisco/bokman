import { EDGE_COUNT, SHORT_COUNT } from "./constants";
import type { PaginationPage } from "./type";

const range = (from: number, count: number) => Array.from({ length: count }, (_, index) => from + index);

export function resolvePages(page: number, pageCount: number): PaginationPage[] {
  if (pageCount <= SHORT_COUNT) {
    return range(1, pageCount);
  }

  if (page < EDGE_COUNT) {
    return [...range(1, EDGE_COUNT), "gap-end", pageCount];
  }

  if (page > pageCount - EDGE_COUNT + 1) {
    return [1, "gap-start", ...range(pageCount - EDGE_COUNT + 1, EDGE_COUNT)];
  }

  return [1, "gap-start", page - 1, page, page + 1, "gap-end", pageCount];
}
