"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "../../util";
import { NativeSelect } from "../native-select";
import { NativeOption } from "../native-option";
import { Button } from "../button";
import { resolvePages } from "./resolver";
import type { PaginationProps } from "./type";

export const Pagination = forwardRef<HTMLElement, PaginationProps>(
  (
    {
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
      <nav ref={ref} aria-label={label} className={cn("flex flex-wrap items-center gap-1", className)} {...props}>
        {total !== undefined && (
          <span className="me-2 text-sm text-muted" aria-live="polite">
            {total + " results"}
          </span>
        )}
        {pageSize !== undefined && onPageSizeChange && (
          <NativeSelect
            className="w-auto"
            aria-label="Page size"
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.currentTarget.value))}
          >
            {Array.from(new Set([...pageSizes, pageSize]))
              .filter((size) => Number.isInteger(size) && size > 0)
              .sort((a, b) => a - b)
              .map((size) => (
                <NativeOption key={size} value={size}>
                  {size}
                </NativeOption>
              ))}
          </NativeSelect>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
        </Button>
        {resolvePages(page, pageCount).map((item) =>
          typeof item === "string" ? (
            <span key={item} aria-hidden className="hidden md:inline w-7 text-center text-sm text-muted">
              …
            </span>
          ) : (
            <Button
              type="button"
              key={item}
              variant={item === page ? "outline" : "ghost"}
              aria-label={`Page ${item}`}
              aria-current={item === page ? "page" : undefined}
              className="hidden aria-[current=page]:inline-flex md:inline-flex lg:min-w-7 px-2 tabular-nums"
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
          <ChevronRight size={16} />
        </Button>
      </nav>
    );
  },
);

Pagination.displayName = "Pagination";
