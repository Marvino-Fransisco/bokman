import type { Toast } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { ToastProps } from "../toast";

export type ToastOptions = Pick<ToastProps, "title" | "description" | "variant" | "action" | "duration">;

export type ToastItem = ToastOptions & { id: string; open: boolean };

export interface ToastApi {
  show: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

export interface ToastProviderProps
  extends
    Omit<ComponentPropsWithoutRef<typeof Toast.Viewport>, "asChild">,
    Pick<ComponentPropsWithoutRef<typeof Toast.Provider>, "duration"> {}
