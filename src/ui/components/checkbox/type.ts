import type { LoadingProps } from "../../common/loading/type";
import type { VariantProps } from "class-variance-authority";
import type { Checkbox } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { checkboxVariants } from "./variants";

export type CheckboxVariantProps = VariantProps<typeof checkboxVariants>;

export interface CheckboxProps
  extends
    LoadingProps,
    Omit<ComponentPropsWithoutRef<typeof Checkbox.Root>, "asChild" | "children">,
    CheckboxVariantProps {}
