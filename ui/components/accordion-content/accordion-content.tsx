"use client";

import { Accordion as AccordionPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { AccordionContentProps } from "./type";

export const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <AccordionPrimitive.Content
        ref={ref}
        className="overflow-hidden data-[state=closed]:animate-ui-collapse data-[state=open]:animate-ui-expand motion-reduce:data-[state=closed]:animate-none motion-reduce:data-[state=open]:animate-none"
        {...props}
      >
        <div className={cn("pb-4 text-sm text-muted-foreground", className)}>{children}</div>
      </AccordionPrimitive.Content>
    );
  },
);

AccordionContent.displayName = "AccordionContent";
