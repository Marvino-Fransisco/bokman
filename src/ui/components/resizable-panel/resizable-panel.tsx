"use client";
import { forwardRef, useId } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { useValue } from "../../common/value/hook";
import { pointerSize, keySize } from "./resolver";
import type { ResizablePanelProps } from "./type";

export const ResizablePanel = forwardRef<HTMLDivElement, ResizablePanelProps>(
  (
    {
      loading,
      first,
      second,
      label,
      min = 15,
      max = 85,
      size,
      defaultSize = 50,
      onSizeChange,
      style,
      className,
      ...props
    },
    ref,
  ) => {
    const [current, change] = useValue(size, defaultSize, onSizeChange);
    const low = Math.max(0, Math.min(100, min));
    const high = Math.min(100, Math.max(low, max));
    const clamp = (next: number) => Math.max(low, Math.min(high, next));
    const position = clamp(current);
    const id = useId();

    return (
      <div
        ref={ref}
        className={cn(
          resolveLoadingClass(loading),
          "grid min-w-0 grid-cols-1 gap-y-3 md:grid-cols-[minmax(0,var(--first))_0.5rem_minmax(0,var(--second))]",
          className,
        )}
        style={{ "--first": position + "fr", "--second": 100 - position + "fr", ...style } as React.CSSProperties}
        {...resolveLoading(loading)}
        {...props}
      >
        <div id={id} className="overflow-auto">
          {first}
        </div>
        <div
          role="separator"
          tabIndex={0}
          aria-label={label}
          aria-controls={id}
          aria-orientation="vertical"
          aria-valuemin={low}
          aria-valuemax={high}
          aria-valuenow={position}
          className="hidden md:block cursor-col-resize touch-none bg-light outline-none hover:bg-border focus-visible:ring-1 focus-visible:ring-primary"
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              change(clamp(pointerSize(e.currentTarget, e.clientX)));
            }
          }}
          onKeyDown={(e) => {
            const next = keySize(e.key, position, low, high, e.currentTarget);

            if (next !== undefined) {
              e.preventDefault();
              change(clamp(next));
            }
          }}
        />
        <div className="overflow-auto">{second}</div>
      </div>
    );
  },
);
ResizablePanel.displayName = "ResizablePanel";
