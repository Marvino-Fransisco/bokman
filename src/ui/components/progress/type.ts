import type { LoadingProps } from "../../common/loading/type";
import type { Progress } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { RadiusProps } from "../../common/radius/type";

export interface ProgressProps
  extends LoadingProps, RadiusProps, Omit<ComponentPropsWithoutRef<typeof Progress.Root>, "asChild" | "children"> {
  label: string;
}
