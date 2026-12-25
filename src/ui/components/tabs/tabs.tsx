"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import type { TabsProps } from "./type";

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  ({ loading, label, items, defaultValue = items[0]?.value, className, radius, ...props }, ref) => {
    return (
      <TabsPrimitive.Root
        ref={ref}
        defaultValue={defaultValue}
        className={cn(resolveLoadingClass(loading), "flex flex-col gap-4", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        <TabsPrimitive.List aria-label={label} className="flex flex-wrap gap-1">
          {items.map((item) => (
            <TabsPrimitive.Trigger
              key={item.value}
              value={item.value}
              disabled={item.disabled}
              className={cn(
                radiusVariants({ radius }),
                "ui-press ui-target cursor-pointer px-3 py-1.5 text-sm font-medium outline-none hover:bg-light",
                "focus-visible:ring-1 focus-visible:ring-primary",
                "data-[state=active]:bg-light data-[state=inactive]:text-muted hover:data-[state=inactive]:text-primary",
                "disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              {item.label}
            </TabsPrimitive.Trigger>
          ))}
        </TabsPrimitive.List>
        {items.map((item) => (
          <TabsPrimitive.Content
            key={item.value}
            value={item.value}
            className={cn(
              "animate-ui-fade-in outline-none focus-visible:ring-1 focus-visible:ring-primary",
              radiusVariants({ radius }),
            )}
          >
            {item.content}
          </TabsPrimitive.Content>
        ))}
      </TabsPrimitive.Root>
    );
  },
);

Tabs.displayName = "Tabs";
