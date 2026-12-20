import type { VariantProps } from "class-variance-authority";
import type { AlertDialog } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from "react";
import type { alertDialogVariants } from "./variants";

export interface AlertDialogProps
  extends
    Omit<ComponentPropsWithoutRef<typeof AlertDialog.Content>, "asChild" | "title">,
    Pick<ComponentPropsWithoutRef<typeof AlertDialog.Root>, "open" | "defaultOpen" | "onOpenChange">,
    VariantProps<typeof alertDialogVariants> {
  title: ReactNode;
  description: ReactNode;
  trigger?: ReactElement;
}
