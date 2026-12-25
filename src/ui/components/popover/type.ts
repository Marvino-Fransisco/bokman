import type { Popover } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactElement } from "react";
import type { LoadingProps } from "../../common/loading/type";
import type { RadiusProps } from "../../common/radius/type";

export interface PopoverProps
  extends
    RadiusProps,
    LoadingProps,
    Omit<ComponentPropsWithoutRef<typeof Popover.Content>, "asChild">,
    Pick<ComponentPropsWithoutRef<typeof Popover.Root>, "open" | "defaultOpen" | "onOpenChange"> {
  label: string;
  trigger: ReactElement;
}
