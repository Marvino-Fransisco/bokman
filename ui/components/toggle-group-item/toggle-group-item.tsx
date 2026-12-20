"use client";

import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { toggleVariants } from "../toggle";
import { useToggleGroup } from "../toggle-group";
import type { ToggleGroupItemProps } from "./type";

export const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(({ className, ...props }, ref) => {
  return <ToggleGroupPrimitive.Item ref={ref} className={cn(toggleVariants(useToggleGroup()), className)} {...props} />;
});

ToggleGroupItem.displayName = "ToggleGroupItem";
