"use client";
import { forwardRef, useState, useId } from "react";
import { InputGroup } from "../input-group";
import { Input } from "../input";
import { InputGroupAction } from "../input-group-action";
import { Eye, EyeOff } from "lucide-react";
import type { PasswordInputProps } from "./type";

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(({ error, className, ...props }, ref) => {
  const [visible, setVisible] = useState(false);
  const id = useId();
  const Icon = visible ? EyeOff : Eye;

  return (
    <div>
      <InputGroup>
        <Input
          ref={ref}
          className={className}
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          {...props}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={[props["aria-describedby"], error ? id : null].filter(Boolean).join(" ") || undefined}
        />
        <InputGroupAction
          disabled={props.disabled}
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
        >
          <Icon aria-hidden size={16} />
        </InputGroupAction>
      </InputGroup>
      {error && (
        <span className="text-sm text-error" id={id} role="alert">
          {error}
        </span>
      )}
    </div>
  );
});
PasswordInput.displayName = "PasswordInput";
