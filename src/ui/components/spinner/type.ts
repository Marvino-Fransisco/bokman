import type { LoadingProps } from "../../common/loading/type";
import type { VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import type { spinnerVariants } from "./variants";

export interface SpinnerProps
  extends LoadingProps, Omit<HTMLAttributes<HTMLSpanElement>, "children">, VariantProps<typeof spinnerVariants> {
  label?: string;
}
