"use client";

import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { Button } from "../button";
import type { AlertDialogCancelProps } from "./type";

export const AlertDialogCancel = forwardRef<HTMLButtonElement, AlertDialogCancelProps>(
  ({ variant = "outline", ...props }, ref) => {
    return (
      <AlertDialogPrimitive.Cancel asChild>
        <Button ref={ref} variant={variant} {...props} />
      </AlertDialogPrimitive.Cancel>
    );
  },
);

AlertDialogCancel.displayName = "AlertDialogCancel";
