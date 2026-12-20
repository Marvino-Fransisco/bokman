import { forwardRef } from "react";
import { cn } from "../../util";
import type { BreadcrumbProps } from "./type";

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(
  ({ className, label = "Breadcrumb", children, ...props }, ref) => {
    return (
      <nav ref={ref} aria-label={label} className={cn("text-sm", className)} {...props}>
        <ol className="flex flex-wrap items-center gap-1.5">{children}</ol>
      </nav>
    );
  },
);

Breadcrumb.displayName = "Breadcrumb";
