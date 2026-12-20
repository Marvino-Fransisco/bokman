import type { Progress } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { RadiusProps } from "../../common/radius/type";

export interface ProgressProps
  extends RadiusProps, Omit<ComponentPropsWithoutRef<typeof Progress.Root>, "asChild" | "children"> {
  label: string;
}
