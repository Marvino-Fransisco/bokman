"use client";

import { Avatar as AvatarPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { AvatarProps } from "./type";
import { avatarVariants } from "./variants";

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  ({ className, radius, name, src, fallback, size, ...props }, ref) => {
    return (
      <AvatarPrimitive.Root
        ref={ref}
        role="img"
        aria-label={name}
        className={cn(avatarVariants({ radius, size }), className)}
        {...props}
      >
        <AvatarPrimitive.Image src={src} alt="" className="size-full animate-ui-fade-in object-cover" />
        <AvatarPrimitive.Fallback aria-hidden>{fallback ?? name.slice(0, 1).toUpperCase()}</AvatarPrimitive.Fallback>
      </AvatarPrimitive.Root>
    );
  },
);

Avatar.displayName = "Avatar";
