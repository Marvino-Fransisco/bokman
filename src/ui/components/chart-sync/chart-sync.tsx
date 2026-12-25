"use client";
import { forwardRef, useState } from "react";
import { cn } from "../../util";
import { ChartSyncContext } from "./context";
import type { ChartSyncProps } from "./type";

export const ChartSync = forwardRef<HTMLDivElement, ChartSyncProps>(
  ({ date, onDateChange, className, ...props }, ref) => {
    const [inner, setInner] = useState<string | null>(null);

    const setDate = (next: string | null) => {
      setInner(next);
      onDateChange?.(next);
    };

    return (
      <ChartSyncContext.Provider value={{ date: date === undefined ? inner : date, setDate }}>
        <div ref={ref} className={cn("flex min-w-0 flex-col gap-4", className)} {...props} />
      </ChartSyncContext.Provider>
    );
  },
);
ChartSync.displayName = "ChartSync";
