import type { LoadingProps } from "../../common/loading/type";
import type { VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import type { badgeVariants } from "./variants";

export interface BadgeProps extends LoadingProps, HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}
