"use client";

import { Accordion as AccordionPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { AccordionProps } from "./type";

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(({ className, ...props }, ref) => {
  return <AccordionPrimitive.Root ref={ref} className={cn("w-full", className)} {...props} />;
});

Accordion.displayName = "Accordion";
