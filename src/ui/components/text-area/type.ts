import { TextareaHTMLAttributes } from "react";
import { VariantProps } from "class-variance-authority";
import { textAreaVariants } from "./variants";

export type TextAreaVariantProps = VariantProps<typeof textAreaVariants>;

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, TextAreaVariantProps {}
