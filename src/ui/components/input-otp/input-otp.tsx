"use client";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { useValue } from "../../common/value/hook";
import { Input } from "../input";
import type { InputOtpProps } from "./type";

export const InputOtp = forwardRef<HTMLInputElement, InputOtpProps>(
  ({ loading, length = 6, value, defaultValue = "", onValueChange, onChange, onPaste, className, ...props }, ref) => {
    const [current, change] = useValue(value, defaultValue, onValueChange);
    const count = Number.isInteger(length) && length > 0 ? length : 6;
    const digits = (text: string) => text.replace(/\D/g, "").slice(0, count);

    return (
      <Input
        ref={ref}
        inputMode="numeric"
        autoComplete="one-time-code"
        type="text"
        pattern={"[0-9]{" + count + "}"}
        className={cn(resolveLoadingClass(loading), "font-mono tracking-widest", className)}
        {...resolveLoading(loading)}
        {...props}
        value={digits(current)}
        onPaste={(event) => {
          onPaste?.(event);

          if (!event.defaultPrevented && !props.readOnly) {
            event.preventDefault();
            change(digits(event.clipboardData.getData("text")));
          }
        }}
        onChange={(event) => {
          onChange?.(event);
          change(digits(event.target.value));
        }}
      />
    );
  },
);
InputOtp.displayName = "InputOtp";
