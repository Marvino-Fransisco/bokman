import type { ThHTMLAttributes } from "react";
import type { RadiusProps } from "../../common/radius/type";
import type { SORT_ICONS } from "./constants";

export type TableSort = keyof typeof SORT_ICONS;

export interface TableHeadProps extends RadiusProps, ThHTMLAttributes<HTMLTableCellElement> {
  sort?: TableSort;
  onSort?: () => void;
}
