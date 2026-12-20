"use client";

import { Tooltip as TooltipPrimitive } from "radix-ui";
import { forwardRef, useRef, useState } from "react";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import { DELAY_MS } from "./constants";
import type { TooltipProps } from "./type";

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  ({ content, children, delayDuration = DELAY_MS, className, radius, sideOffset = 4, ...props }, ref) => {
    const trigger = useRef<HTMLButtonElement>(null);
    const [align, setAlign] = useState<"start" | "end">("start");

    function handleOpenChange(open: boolean) {
      if (!open || props.align || !trigger.current) {
        return;
      }

      const { left, right } = trigger.current.getBoundingClientRect();
      const viewportWidth = trigger.current.ownerDocument.documentElement.clientWidth;

      setAlign(left > viewportWidth - right ? "end" : "start");
    }

    return (
      <TooltipPrimitive.Provider delayDuration={delayDuration}>
        <TooltipPrimitive.Root onOpenChange={handleOpenChange}>
          <TooltipPrimitive.Trigger ref={trigger} asChild>
            {children}
          </TooltipPrimitive.Trigger>
          <TooltipPrimitive.Portal>
            <TooltipPrimitive.Content
              ref={ref}
              side="bottom"
              align={align}
              sideOffset={sideOffset}
              className={cn(
                "z-50 max-w-64 bg-primary px-2.5 py-1.5 text-xs text-primary-foreground",
                "origin-(--radix-tooltip-content-transform-origin) animate-ui-pop-in data-[state=closed]:animate-ui-pop-out",
                radiusVariants({ radius }),
                className,
              )}
              {...props}
            >
              {content}
            </TooltipPrimitive.Content>
          </TooltipPrimitive.Portal>
        </TooltipPrimitive.Root>
      </TooltipPrimitive.Provider>
    );
  },
);

Tooltip.displayName = "Tooltip";
