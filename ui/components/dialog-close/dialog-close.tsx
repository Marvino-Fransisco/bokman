"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { Button } from "../button";
import type { DialogCloseProps } from "./type";

export const DialogClose = forwardRef<HTMLButtonElement, DialogCloseProps>(({ variant = "outline", ...props }, ref) => {
  return (
    <DialogPrimitive.Close asChild>
      <Button ref={ref} variant={variant} {...props} />
    </DialogPrimitive.Close>
  );
});

DialogClose.displayName = "DialogClose";
