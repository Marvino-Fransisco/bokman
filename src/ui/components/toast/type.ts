import type { VariantProps } from "class-variance-authority";
import type { Toast } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { toastVariants } from "./variants";

export type ToastAction = { label: string; onSelect: () => void };

export interface ToastProps
  extends
    Omit<ComponentPropsWithoutRef<typeof Toast.Root>, "asChild" | "children" | "title">,
    VariantProps<typeof toastVariants> {
  title: ReactNode;
  description?: ReactNode;
  action?: ToastAction;
}
