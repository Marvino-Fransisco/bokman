import type { LoadingProps } from "../../common/loading/type";
import type { ScrollArea } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { RadiusProps } from "../../common/radius/type";

export interface ScrollAreaProps
  extends LoadingProps, RadiusProps, Omit<ComponentPropsWithoutRef<typeof ScrollArea.Root>, "asChild"> {
  label: string;
}
