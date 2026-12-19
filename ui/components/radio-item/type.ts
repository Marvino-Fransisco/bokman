import type { VariantProps } from "class-variance-authority";
import type { RadioGroup } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { radioVariants } from "./variants";

export type RadioItemVariantProps = VariantProps<typeof radioVariants>;

export interface RadioItemProps
  extends Omit<ComponentPropsWithoutRef<typeof RadioGroup.Item>, "asChild" | "children">, RadioItemVariantProps {}
