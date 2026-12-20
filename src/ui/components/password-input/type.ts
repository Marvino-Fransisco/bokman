import type { InputProps } from "../input";

export type PasswordInputProps = Omit<InputProps, "type"> & { error?: string };
