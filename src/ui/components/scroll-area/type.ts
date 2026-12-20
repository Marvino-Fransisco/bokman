import type { ScrollArea } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { RadiusProps } from "../../common/radius/type";

export interface ScrollAreaProps
  extends RadiusProps, Omit<ComponentPropsWithoutRef<typeof ScrollArea.Root>, "asChild"> {
  label: string;
}
