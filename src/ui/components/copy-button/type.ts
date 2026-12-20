import type { ButtonProps } from "../button";

export type CopyButtonProps = Omit<ButtonProps, "value"> & { value: string; onCopyResult?: (success: boolean) => void };
