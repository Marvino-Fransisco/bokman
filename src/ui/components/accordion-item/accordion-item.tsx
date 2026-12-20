"use client";

import { Accordion as AccordionPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { AccordionItemProps } from "./type";

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(({ className, ...props }, ref) => {
  return (
    <AccordionPrimitive.Item ref={ref} className={cn("border-b border-border last:border-b-0", className)} {...props} />
  );
});

AccordionItem.displayName = "AccordionItem";
