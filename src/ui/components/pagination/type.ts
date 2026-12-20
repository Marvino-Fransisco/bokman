import type { HTMLAttributes } from "react";

export type PaginationPage = number | "gap-start" | "gap-end";

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  label?: string;
  total?: number;
  pageSize?: number;
  pageSizes?: readonly number[];
  onPageSizeChange?: (size: number) => void;
}
