"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { TabsProps } from "./type";

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  ({ label, items, defaultValue = items[0]?.value, className, ...props }, ref) => {
    return (
      <TabsPrimitive.Root
        ref={ref}
        defaultValue={defaultValue}
        className={cn("flex flex-col gap-4", className)}
        {...props}
      >
        <TabsPrimitive.List aria-label={label} className="flex flex-wrap gap-1">
          {items.map((item) => (
            <TabsPrimitive.Trigger
              key={item.value}
              value={item.value}
              disabled={item.disabled}
              className={cn(
                "ui-press cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium outline-none hover:bg-accent",
                "focus-visible:ring-1 focus-visible:ring-ring",
                "data-[state=active]:bg-muted data-[state=inactive]:text-muted-foreground hover:data-[state=inactive]:text-foreground",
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
            className="animate-ui-fade-in rounded-lg outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            {item.content}
          </TabsPrimitive.Content>
        ))}
      </TabsPrimitive.Root>
    );
  },
);

Tabs.displayName = "Tabs";
