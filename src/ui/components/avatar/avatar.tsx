"use client";

import { Avatar as AvatarPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { AvatarProps } from "./type";
import { avatarVariants } from "./variants";

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  ({ loading, className, radius, name, src, fallback, size, ...props }, ref) => {
    return (
      <AvatarPrimitive.Root
        ref={ref}
        role="img"
        aria-label={name}
        className={cn(resolveLoadingClass(loading), avatarVariants({ radius, size }), className)}
        {...resolveLoading(loading)}
        {...props}
      >
        <AvatarPrimitive.Image src={src} alt="" className="size-full animate-ui-fade-in object-cover" />
        <AvatarPrimitive.Fallback aria-hidden>{fallback ?? name.slice(0, 1).toUpperCase()}</AvatarPrimitive.Fallback>
      </AvatarPrimitive.Root>
    );
  },
);

Avatar.displayName = "Avatar";
