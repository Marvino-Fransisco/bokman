import type { LoadingProps } from "../../common/loading/type";
import type { InputProps } from "../input";

export type PasswordInputProps = LoadingProps & Omit<InputProps, "type"> & { error?: string };
