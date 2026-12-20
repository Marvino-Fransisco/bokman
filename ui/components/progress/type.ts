import type { Progress } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export interface ProgressProps extends Omit<ComponentPropsWithoutRef<typeof Progress.Root>, "asChild" | "children"> {
  label: string;
}
