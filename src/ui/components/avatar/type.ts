import type { VariantProps } from "class-variance-authority";
import type { Avatar } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { avatarVariants } from "./variants";

export interface AvatarProps
  extends
    Omit<ComponentPropsWithoutRef<typeof Avatar.Root>, "asChild" | "children">,
    VariantProps<typeof avatarVariants> {
  name: string;
  src?: string;
  fallback?: ReactNode;
}
