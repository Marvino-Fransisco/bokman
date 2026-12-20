import type { VariantProps } from "class-variance-authority";
import type { DropdownMenu } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from "react";
import type { RadiusProps } from "../../common/radius/type";
import type { dropdownMenuItemVariants } from "./variants";

export type DropdownMenuItem = VariantProps<typeof dropdownMenuItemVariants> & {
  id: string;
  label: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
};

export interface DropdownMenuProps
  extends RadiusProps, Omit<ComponentPropsWithoutRef<typeof DropdownMenu.Content>, "asChild" | "children"> {
  trigger: ReactElement;
  items: readonly DropdownMenuItem[];
}
