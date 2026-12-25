"use client";
import { forwardRef, useState, useId } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { InputGroup } from "../input-group";
import { Input } from "../input";
import { InputGroupAction } from "../input-group-action";
import { Icon } from "../icon";
import type { PasswordInputProps } from "./type";

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ loading, error, className, ...props }, ref) => {
    const [visible, setVisible] = useState(false);
    const id = useId();
    const icon = visible ? "eye-off" : "eye";

    return (
      <div>
        <InputGroup>
          <Input
            ref={ref}
            className={cn(resolveLoadingClass(loading), className)}
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            {...resolveLoading(loading)}
            {...props}
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={[props["aria-describedby"], error ? id : null].filter(Boolean).join(" ") || undefined}
          />
          <InputGroupAction
            disabled={props.disabled}
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
          >
            <Icon name={icon} aria-hidden size={16} />
          </InputGroupAction>
        </InputGroup>
        {error && (
          <span className="text-sm text-error" id={id} role="alert">
            {error}
          </span>
        )}
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";
