import type { LoadingProps } from "../../common/loading/type";
import { VariantProps } from "class-variance-authority";
import { InputHTMLAttributes } from "react";
import { inputVariants } from "./variants";

export type InputVariantProps = VariantProps<typeof inputVariants>;

export interface InputProps
  extends LoadingProps, Omit<InputHTMLAttributes<HTMLInputElement>, "size">, InputVariantProps {}
