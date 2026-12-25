import type { LoadingProps } from "../../common/loading/type";
import { TextareaHTMLAttributes } from "react";
import { VariantProps } from "class-variance-authority";
import { textAreaVariants } from "./variants";

export type TextAreaVariantProps = VariantProps<typeof textAreaVariants>;

export interface TextAreaProps
  extends LoadingProps, TextareaHTMLAttributes<HTMLTextAreaElement>, TextAreaVariantProps {}
