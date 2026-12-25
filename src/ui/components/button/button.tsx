"use client";

import { Slot } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { ButtonProps } from "./type";
import { buttonVariants } from "./variants";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ loading, className, radius, variant, size, asChild = false, ...props }, ref) => {
    const Element = asChild ? Slot.Root : "button";

    return (
      <Element
        ref={ref}
        className={cn(resolveLoadingClass(loading), buttonVariants({ radius, variant, size }), className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
