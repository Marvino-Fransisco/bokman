"use client";

import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { toggleVariants } from "../toggle";
import { useToggleGroup } from "../toggle-group";
import type { ToggleGroupItemProps } from "./type";

export const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  ({ loading, className, ...props }, ref) => {
    return (
      <ToggleGroupPrimitive.Item
        ref={ref}
        className={cn(resolveLoadingClass(loading), toggleVariants(useToggleGroup()), className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

ToggleGroupItem.displayName = "ToggleGroupItem";
