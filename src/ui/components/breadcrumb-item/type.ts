import type { AnchorHTMLAttributes } from "react";
import type { RadiusProps } from "../../common/radius/type";

export interface BreadcrumbItemProps extends RadiusProps, AnchorHTMLAttributes<HTMLAnchorElement> {
  current?: boolean;
  asChild?: boolean;
}
