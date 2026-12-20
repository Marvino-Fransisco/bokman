import type { ThHTMLAttributes } from "react";
import type { SORT_ICONS } from "./constants";

export type TableSort = keyof typeof SORT_ICONS;

export interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  sort?: TableSort;
  onSort?: () => void;
}
