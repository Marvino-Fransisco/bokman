import type { LoadingProps } from "../../common/loading/type";
import type { VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import type { cardVariants } from "./variants";

export interface CardProps extends LoadingProps, HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {}
