"use client";
import { forwardRef, useState } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { ToggleGroup } from "../toggle-group";
import { controlHeight } from "../../common/control/variants";
import { useIndicator } from "../../common/indicator/hook";
import { indicatorVariants } from "../../common/indicator/variants";
import type { SegmentedControlProps } from "./type";

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  ({ loading, value, defaultValue, onValueChange, size = "md", className, ...props }, ref) => {
    const [selected, setSelected] = useState(defaultValue ?? "");

    const list = useIndicator("[data-state=on]", ref);

    return (
      <ToggleGroup
        type="single"
        ref={list}
        className={cn(resolveLoadingClass(loading), indicatorVariants(),
          controlHeight[size ?? "md"],
          "ui-target flex-nowrap items-stretch gap-0 bg-base outline -outline-offset-1 outline-border lg:p-0.5",
          className,
        )}
        size={size}
        value={value ?? selected}
        onValueChange={(next) => {
          if (next) {
            setSelected(next);
            onValueChange?.(next);
          }
        }}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);
SegmentedControl.displayName = "SegmentedControl";
