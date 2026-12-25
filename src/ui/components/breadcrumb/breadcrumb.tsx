import { forwardRef } from "react";
import { cn } from "../../util";
import { Icon } from "../icon";
import { LOADING_ITEMS, LOADING_WIDTHS } from "./constants";
import type { BreadcrumbProps } from "./type";

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(
  ({ className, label = "Breadcrumb", loading, loadingItems = LOADING_ITEMS, children, ...props }, ref) => {
    return (
      <nav
        ref={ref}
        aria-label={label}
        aria-busy={loading || undefined}
        className={cn("text-sm", className)}
        {...props}
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          {loading
            ? Array.from({ length: loadingItems }, (_, index) => (
                <li key={index} aria-hidden className="group inline-flex items-center gap-1.5">
                  <span className={cn("ui-skeleton h-4", LOADING_WIDTHS[index % LOADING_WIDTHS.length])} />
                  <Icon name="chevron-right" size={14} className="text-muted group-last:hidden" />
                </li>
              ))
            : children}
        </ol>
      </nav>
    );
  },
);

Breadcrumb.displayName = "Breadcrumb";
