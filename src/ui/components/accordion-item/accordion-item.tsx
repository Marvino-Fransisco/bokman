"use client";

import { Accordion as AccordionPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { AccordionItemProps } from "./type";

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(({ loading, className, ...props }, ref) => {
  return (
    <AccordionPrimitive.Item
      ref={ref}
      className={cn(resolveLoadingClass(loading), "border-b border-border last:border-b-0", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});

AccordionItem.displayName = "AccordionItem";
