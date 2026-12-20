import type { Tooltip } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from "react";
import type { RadiusProps } from "../../common/radius/type";

export interface TooltipProps
  extends RadiusProps, Omit<ComponentPropsWithoutRef<typeof Tooltip.Content>, "asChild" | "content"> {
  content: ReactNode;
  children: ReactElement;
  delayDuration?: number;
}
