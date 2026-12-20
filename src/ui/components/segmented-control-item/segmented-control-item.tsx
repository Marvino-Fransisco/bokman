import { forwardRef } from "react";
import { cn } from "../../util";
import { ToggleGroupItem } from "../toggle-group-item";
import type { SegmentedControlItemProps } from "./type";

export const SegmentedControlItem = forwardRef<HTMLButtonElement, SegmentedControlItemProps>(
  ({ className, ...props }, ref) => {
    return <ToggleGroupItem ref={ref} className={cn("data-[state=on]:font-semibold", className)} {...props} />;
  },
);
SegmentedControlItem.displayName = "SegmentedControlItem";
