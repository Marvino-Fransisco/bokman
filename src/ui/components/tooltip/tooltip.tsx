"use client";

import { Tooltip as TooltipPrimitive } from "radix-ui";
import { forwardRef, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import { DELAY_MS } from "./constants";
import type { TooltipProps } from "./type";

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  ({ content, children, delayDuration = DELAY_MS, className, radius, sideOffset = 4, ...props }, ref) => {
    const trigger = useRef<HTMLButtonElement>(null);
    const [align, setAlign] = useState<"start" | "end">("start");

    const [open, setOpen] = useState(false);

    useLayoutEffect(() => {
      const button = trigger.current;

      if (!open || props.align || !button) {
        return;
      }

      const updateAlignment = () => {
        const { left, right } = button.getBoundingClientRect();
        const viewportWidth = button.ownerDocument.documentElement.clientWidth;

        setAlign(left > viewportWidth - right ? "end" : "start");
      };

      updateAlignment();

      const observer = new IntersectionObserver(updateAlignment, {
        rootMargin: "0px -50% 0px 0px",
        threshold: 0.5,
      });

      observer.observe(button);

      return () => observer.disconnect();
    }, [open, props.align]);

    return (
      <TooltipPrimitive.Provider delayDuration={delayDuration}>
        <TooltipPrimitive.Root onOpenChange={setOpen}>
          <TooltipPrimitive.Trigger ref={trigger} asChild>
            {children}
          </TooltipPrimitive.Trigger>
          <TooltipPrimitive.Portal>
            <TooltipPrimitive.Content
              ref={ref}
              side="bottom"
              collisionPadding={4}
              align={align}
              sideOffset={sideOffset}
              className={cn(
                "z-50 max-w-[min(16rem,var(--radix-tooltip-content-available-width))] wrap-anywhere bg-primary px-2.5 py-1.5 text-xs text-primary-foreground",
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
