import type { ScrollArea } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export interface ScrollAreaProps extends Omit<ComponentPropsWithoutRef<typeof ScrollArea.Root>, "asChild"> {
  label: string;
}
