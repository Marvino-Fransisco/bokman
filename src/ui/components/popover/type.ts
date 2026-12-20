import type { Popover } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactElement } from "react";

export interface PopoverProps
  extends
    Omit<ComponentPropsWithoutRef<typeof Popover.Content>, "asChild">,
    Pick<ComponentPropsWithoutRef<typeof Popover.Root>, "open" | "defaultOpen" | "onOpenChange"> {
  label: string;
  trigger: ReactElement;
}
