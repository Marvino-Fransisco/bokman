"use client";

import { Icon } from "../icon";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Select } from "../select";
import { Button } from "../button";
import { resolvePages } from "./resolver";
import type { PaginationProps } from "./type";

export const Pagination = forwardRef<HTMLElement, PaginationProps>(
  (
    {
      loading,
      className,
      label = "Pagination",
      page,
      pageCount,
      onPageChange,
      total,
      pageSize,
      pageSizes = [10, 25, 50],
      onPageSizeChange,
      ...props
    },
    ref,
  ) => {
    return (
      <nav
        ref={ref}
        aria-label={label}
        className={cn(resolveLoadingClass(loading), "flex flex-wrap items-center gap-1", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        {total !== undefined && (
          <span className="me-2 text-sm text-muted" aria-live="polite">
            {total + " results"}
          </span>
        )}
        {pageSize !== undefined && onPageSizeChange && (
          <span className="w-20 shrink-0">
            <Select
              aria-label="Page size"
              searchable={false}
              value={String(pageSize)}
              onValueChange={(size) => onPageSizeChange(Number(size))}
              options={Array.from(new Set([...pageSizes, pageSize]))
                .filter((size) => Number.isInteger(size) && size > 0)
                .sort((a, b) => a - b)
                .map((size) => ({ value: String(size), label: String(size) }))}
            />
          </span>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <Icon name="chevron-left" size={16} />
        </Button>
        {resolvePages(page, pageCount).map((item) =>
          typeof item === "string" ? (
            <span key={item} aria-hidden className="hidden md:inline w-9 text-center text-sm text-muted">
              …
            </span>
          ) : (
            <Button
              type="button"
              key={item}
              variant={item === page ? "outline" : "ghost"}
              aria-label={`Page ${item}`}
              aria-current={item === page ? "page" : undefined}
              className="hidden aria-[current=page]:inline-flex md:inline-flex lg:min-w-9 px-2 tabular-nums"
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          ),
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          <Icon name="chevron-right" size={16} />
        </Button>
      </nav>
    );
  },
);

Pagination.displayName = "Pagination";
