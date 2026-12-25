"use client";

import { Accordion as AccordionPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { AccordionProps } from "./type";

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(({ loading, className, ...props }, ref) => {
  return (
    <AccordionPrimitive.Root
      ref={ref}
      className={cn(resolveLoadingClass(loading), "w-full", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});

Accordion.displayName = "Accordion";
