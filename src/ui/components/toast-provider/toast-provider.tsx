"use client";

import { Toast as ToastPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { Toast } from "../toast";
import { DURATION_MS } from "./constants";
import { ToastContext } from "./context";
import { useToastItems } from "./hook";
import type { ToastProviderProps } from "./type";

export const ToastProvider = forwardRef<HTMLOListElement, ToastProviderProps>(
  ({ className, children, duration = DURATION_MS, ...props }, ref) => {
    const { items, api } = useToastItems();

    return (
      <ToastContext.Provider value={api}>
        <ToastPrimitive.Provider duration={duration} swipeDirection="right">
          {children}
          {items.map(({ id, ...item }) => (
            <Toast key={id} {...item} onOpenChange={(open) => !open && api.dismiss(id)} />
          ))}
          <ToastPrimitive.Viewport
            ref={ref}
            className={cn(
              "pointer-events-none fixed right-0 bottom-0 z-100 flex w-full max-w-sm flex-col gap-2 p-4 outline-none",
              className,
            )}
            {...props}
          />
        </ToastPrimitive.Provider>
      </ToastContext.Provider>
    );
  },
);

ToastProvider.displayName = "ToastProvider";
