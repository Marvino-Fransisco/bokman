import type { LoadingProps } from "../../common/loading/type";
import { VariantProps } from "class-variance-authority";
import { formMessageVariants } from "./variants";
import { HTMLAttributes } from "react";

export type FormMessageVariantProps = VariantProps<typeof formMessageVariants>;

export interface FormMessageProps extends LoadingProps, HTMLAttributes<HTMLParagraphElement>, FormMessageVariantProps {}
