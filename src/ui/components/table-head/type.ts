import type { ReactNode, ThHTMLAttributes } from "react";
import type { LoadingProps } from "../../common/loading/type";
import type { RadiusProps } from "../../common/radius/type";
import type { IconName } from "../icon";
import type { SORT_ICONS } from "./constants";

export type TableSort = keyof typeof SORT_ICONS;

export type TableHeadMenuItem = {
  id: string;
  label: ReactNode;
  icon?: IconName;
  disabled?: boolean;
  onSelect: () => void;
};

export interface TableHeadMenuOptions {
  sort?: TableSort;
  onSortChange?: (sort: TableSort) => void;
  filter?: string;
  onFilterChange?: (filter: string) => void;
  filterPlaceholder?: string;
  onHide?: () => void;
  menuItems?: readonly TableHeadMenuItem[];
}

export interface TableHeadProps
  extends LoadingProps, RadiusProps, TableHeadMenuOptions, Omit<ThHTMLAttributes<HTMLTableCellElement>, "onChange"> {
  onSort?: () => void;
  menu?: boolean;
  menuLabel?: string;
}

export interface TableHeadMenuProps extends RadiusProps, TableHeadMenuOptions {
  label: string;
  children: ReactNode;
}

export interface TableHeadActionProps extends RadiusProps {
  icon: IconName;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
  onSelect: () => void;
}
