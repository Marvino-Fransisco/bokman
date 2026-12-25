import type { VariantProps } from "class-variance-authority";
import type { DropdownMenu } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from "react";
import type { LoadingProps } from "../../common/loading/type";
import type { RadiusProps } from "../../common/radius/type";
import type { dropdownMenuItemVariants } from "./variants";

export type DropdownMenuItem = VariantProps<typeof dropdownMenuItemVariants> & {
  id: string;
  label: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
};

export interface DropdownMenuProps
  extends
    LoadingProps,
    RadiusProps,
    Omit<ComponentPropsWithoutRef<typeof DropdownMenu.Content>, "asChild" | "children"> {
  trigger: ReactElement;
  items: readonly DropdownMenuItem[];
}
