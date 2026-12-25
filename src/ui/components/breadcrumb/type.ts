import type { HTMLAttributes } from "react";
import type { LoadingProps } from "../../common/loading/type";

export interface BreadcrumbProps extends LoadingProps, HTMLAttributes<HTMLElement> {
  label?: string;
  loadingItems?: number;
}
