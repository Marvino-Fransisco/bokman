import type { AnchorHTMLAttributes } from "react";

export interface BreadcrumbItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  current?: boolean;
  asChild?: boolean;
}
