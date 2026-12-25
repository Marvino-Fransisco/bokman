"use client";
import { forwardRef, useId } from "react";
import { cn } from "../../util";
import { HoverCard as Hover } from "radix-ui";
import { SkeletonText } from "../skeleton-text";
import type { HoverCardProps } from "./type";

export const HoverCard = forwardRef<HTMLDivElement, HoverCardProps>(
  ({ trigger, openDelay = 200, closeDelay = 150, loading, className, children, ...props }, ref) => {
    const id = useId();

    return (
      <Hover.Root openDelay={openDelay} closeDelay={closeDelay}>
        <Hover.Trigger asChild aria-describedby={id}>
          {trigger}
        </Hover.Trigger>
        <Hover.Portal>
          <Hover.Content
            id={id}
            ref={ref}
            role="tooltip"
            sideOffset={6}
            aria-busy={loading || undefined}
            className={cn(
              "z-50 max-w-xs animate-ui-pop-in border border-border bg-base p-3 text-sm text-primary shadow-md data-[state=closed]:animate-ui-pop-out",
              className,
            )}
            {...props}
          >
            {loading ? <SkeletonText className="w-48" /> : children}
          </Hover.Content>
        </Hover.Portal>
      </Hover.Root>
    );
  },
);
HoverCard.displayName = "HoverCard";
