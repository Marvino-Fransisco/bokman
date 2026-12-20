"use client";

import { Slot } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { ButtonProps } from "./type";
import { buttonVariants } from "./variants";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, radius, variant, size, asChild = false, ...props }, ref) => {
    const Element = asChild ? Slot.Root : "button";

    return <Element ref={ref} className={cn(buttonVariants({ radius, variant, size }), className)} {...props} />;
  },
);

Button.displayName = "Button";
