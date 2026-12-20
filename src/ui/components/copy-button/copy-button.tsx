"use client";
import { forwardRef, useState } from "react";
import { Button } from "../button";
import type { CopyButtonProps } from "./type";

export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(
  ({ value, onCopyResult, onClick, children = "Copy", className, ...props }, ref) => {
    const [state, setState] = useState("");

    const copy = async () => {
      setState("Copying");

      let success = true;

      try {
        await navigator.clipboard.writeText(value);
      } catch {
        success = false;
      }

      setState(success ? "Copied" : "Copy failed");
      onCopyResult?.(success);
    };

    return (
      <Button
        type="button"
        variant="outline"
        ref={ref}
        className={className}
        {...props}
        disabled={props.disabled || state === "Copying"}
        onClick={(event) => {
          onClick?.(event);

          if (!event.defaultPrevented) {
            void copy();
          }
        }}
      >
        <span aria-live="polite">{state || children}</span>
      </Button>
    );
  },
);
CopyButton.displayName = "CopyButton";
