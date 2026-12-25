import type { LoadingProps } from "../../common/loading/type";
import type { ButtonProps } from "../button";

export type CopyButtonProps = LoadingProps &
  Omit<ButtonProps, "value"> & { value: string; onCopyResult?: (success: boolean) => void };
