"use client";

import { Slider as SliderPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { resolveThumbs } from "./resolver";
import type { SliderProps } from "./type";

export const Slider = forwardRef<HTMLSpanElement, SliderProps>(({ className, label, ...props }, ref) => {
  return (
    <SliderPrimitive.Root
      ref={ref}
      className={cn(
        "group relative flex touch-none items-center select-none",
        "data-[orientation=horizontal]:h-5 data-[orientation=horizontal]:w-full",
        "data-[orientation=vertical]:h-40 data-[orientation=vertical]:w-5 data-[orientation=vertical]:flex-col",
        "cursor-pointer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative grow overflow-hidden rounded-full bg-muted-foreground/30 data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5">
        <SliderPrimitive.Range className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
      </SliderPrimitive.Track>
      {resolveThumbs(label, props.value ?? props.defaultValue).map((name) => (
        <SliderPrimitive.Thumb
          key={name}
          aria-label={name}
          className={cn(
            "block size-4 rounded-full border border-primary bg-background shadow-sm outline-none",
            "transition-[scale,box-shadow] duration-150 ease-out motion-reduce:transition-none",
            "not-data-[disabled]:cursor-grab not-data-[disabled]:hover:ring-4 not-data-[disabled]:hover:ring-ring/15",
            "not-data-[disabled]:active:scale-115 not-data-[disabled]:active:cursor-grabbing",
            "focus-visible:ring-2 focus-visible:ring-ring",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
});

Slider.displayName = "Slider";
