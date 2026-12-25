"use client";

import { Accordion as AccordionPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { AccordionContentProps } from "./type";

export const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ loading, className, children, ...props }, ref) => {
    return (
      <AccordionPrimitive.Content
        ref={ref}
        className="overflow-hidden data-[state=closed]:animate-ui-collapse data-[state=open]:animate-ui-expand motion-reduce:data-[state=closed]:animate-none motion-reduce:data-[state=open]:animate-none"
        {...resolveLoading(loading)}
        {...props}
      >
        <div className={cn(resolveLoadingClass(loading), "pb-4 text-sm text-muted", className)}>{children}</div>
      </AccordionPrimitive.Content>
    );
  },
);

AccordionContent.displayName = "AccordionContent";
