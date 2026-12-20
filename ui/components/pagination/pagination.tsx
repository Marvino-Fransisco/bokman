"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "../../util";
import { Button } from "../button";
import { resolvePages } from "./resolver";
import type { PaginationProps } from "./type";

export const Pagination = forwardRef<HTMLElement, PaginationProps>(
  ({ className, label = "Pagination", page, pageCount, onPageChange, ...props }, ref) => {
    return (
      <nav ref={ref} aria-label={label} className={cn("flex items-center gap-1", className)} {...props}>
        <Button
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
            <span key={item} aria-hidden className="w-7 text-center text-sm text-muted-foreground">
              …
            </span>
          ) : (
            <Button
              key={item}
              variant={item === page ? "outline" : "ghost"}
              aria-label={`Page ${item}`}
              aria-current={item === page ? "page" : undefined}
              className="min-w-7 px-2 tabular-nums"
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          ),
        )}
        <Button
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
