"use client";

import { Icon } from "../icon";
import { Accordion as AccordionPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import type { AccordionTriggerProps } from "./type";

export const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ loading, className, radius, children, ...props }, ref) => {
    return (
      <AccordionPrimitive.Header className="flex">
        <AccordionPrimitive.Trigger
          ref={ref}
          className={cn(
            resolveLoadingClass(loading),
            "group flex flex-1 cursor-pointer items-center justify-between gap-4 py-3 text-left text-sm font-medium",
            "transition-colors outline-none hover:text-primary/70 active:text-primary/50",
            "focus-visible:ring-1 focus-visible:ring-primary",
            "disabled:cursor-not-allowed disabled:opacity-50",
            radiusVariants({ radius }),
            className,
          )}
          {...resolveLoading(loading)}
          {...props}
        >
          {children}
          <Icon
            name="chevron-down"
            size={16}
            aria-hidden
            className="shrink-0 text-muted transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
          />
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
    );
  },
);

AccordionTrigger.displayName = "AccordionTrigger";
