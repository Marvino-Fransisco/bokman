import type { LoadingProps } from "../../common/loading/type";
import type { VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import type { containerVariants } from "./variants";

export interface ContainerProps
  extends LoadingProps, HTMLAttributes<HTMLDivElement>, VariantProps<typeof containerVariants> {
  asChild?: boolean;
}
