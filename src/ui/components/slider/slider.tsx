"use client";

import { Slider as SliderPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import { resolveThumbs } from "./resolver";
import type { SliderProps } from "./type";

export const Slider = forwardRef<HTMLSpanElement, SliderProps>(
  ({ loading, className, radius, label, ...props }, ref) => {
    return (
      <SliderPrimitive.Root
        ref={ref}
        className={cn(
          resolveLoadingClass(loading),
          "group relative flex touch-none items-center select-none",
          "data-[orientation=horizontal]:h-5 data-[orientation=horizontal]:w-full",
          "data-[orientation=vertical]:h-40 data-[orientation=vertical]:w-5 data-[orientation=vertical]:flex-col",
          "ui-target cursor-pointer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      >
        <SliderPrimitive.Track
          className={cn(
            "relative grow overflow-hidden bg-muted/30 data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5",
            radiusVariants({ radius }),
          )}
        >
          <SliderPrimitive.Range className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
        </SliderPrimitive.Track>
        {resolveThumbs(label, props.value ?? props.defaultValue).map((name) => (
          <SliderPrimitive.Thumb
            key={name}
            aria-label={name}
            className={cn(
              radiusVariants({ radius }),
              "block size-4 border border-primary bg-base shadow-sm outline-none",
              "transition-[scale,box-shadow] duration-150 ease-out motion-reduce:transition-none",
              "not-data-[disabled]:cursor-grab not-data-[disabled]:hover:ring-4 not-data-[disabled]:hover:ring-primary/15",
              "not-data-[disabled]:active:scale-115 not-data-[disabled]:active:cursor-grabbing",
              "focus-visible:ring-2 focus-visible:ring-primary",
            )}
          />
        ))}
      </SliderPrimitive.Root>
    );
  },
);

Slider.displayName = "Slider";
