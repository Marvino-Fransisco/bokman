import type { VariantProps } from "class-variance-authority";
import type { Dialog } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from "react";
import type { LoadingProps } from "../../common/loading/type";
import type { dialogVariants } from "./variants";

export interface DialogProps
  extends
    LoadingProps,
    Omit<ComponentPropsWithoutRef<typeof Dialog.Content>, "asChild" | "title">,
    Pick<ComponentPropsWithoutRef<typeof Dialog.Root>, "open" | "defaultOpen" | "onOpenChange">,
    VariantProps<typeof dialogVariants> {
  title: ReactNode;
  description?: ReactNode;
  trigger?: ReactElement;
}
