import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { ToggleGroupItem } from "../toggle-group-item";
import type { SegmentedControlItemProps } from "./type";

export const SegmentedControlItem = forwardRef<HTMLButtonElement, SegmentedControlItemProps>(
  ({ loading, className, ...props }, ref) => {
    return (
      <ToggleGroupItem
        ref={ref}
        className={cn(resolveLoadingClass(loading), "h-auto data-[state=on]:font-semibold in-data-indicator:data-[state=on]:bg-transparent", className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);
SegmentedControlItem.displayName = "SegmentedControlItem";
