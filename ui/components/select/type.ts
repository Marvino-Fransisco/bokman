import type { VariantProps } from "class-variance-authority";
import type { Select } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { selectVariants } from "./variants";

export type SelectOption = { value: string; label: ReactNode; disabled?: boolean };

export interface SelectProps
  extends
    Omit<ComponentPropsWithoutRef<typeof Select.Trigger>, "asChild" | "children" | "value" | "defaultValue">,
    Pick<
      ComponentPropsWithoutRef<typeof Select.Root>,
      "value" | "defaultValue" | "onValueChange" | "name" | "required"
    >,
    VariantProps<typeof selectVariants> {
  options: readonly SelectOption[];
  placeholder?: string;
}
