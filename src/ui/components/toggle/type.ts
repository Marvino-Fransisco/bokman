import type { VariantProps } from "class-variance-authority";
import type { Toggle } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { toggleVariants } from "./variants";

export type ToggleVariantProps = VariantProps<typeof toggleVariants>;

export interface ToggleProps
  extends Omit<ComponentPropsWithoutRef<typeof Toggle.Root>, "asChild">, ToggleVariantProps {}
