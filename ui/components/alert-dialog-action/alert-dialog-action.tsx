"use client";

import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { Button } from "../button";
import type { AlertDialogActionProps } from "./type";

export const AlertDialogAction = forwardRef<HTMLButtonElement, AlertDialogActionProps>(
  ({ variant = "solid", ...props }, ref) => {
    return (
      <AlertDialogPrimitive.Action asChild>
        <Button ref={ref} variant={variant} {...props} />
      </AlertDialogPrimitive.Action>
    );
  },
);

AlertDialogAction.displayName = "AlertDialogAction";
