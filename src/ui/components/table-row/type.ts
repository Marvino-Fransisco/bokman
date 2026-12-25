import type { LoadingProps } from "../../common/loading/type";
import type { HTMLAttributes } from "react";

export interface TableRowProps extends LoadingProps, HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
}
