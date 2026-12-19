import type { Tooltip } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from "react";

export interface TooltipProps extends Omit<ComponentPropsWithoutRef<typeof Tooltip.Content>, "asChild" | "content"> {
  content: ReactNode;
  children: ReactElement;
  delayDuration?: number;
}
