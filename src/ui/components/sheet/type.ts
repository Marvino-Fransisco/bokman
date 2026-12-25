import type { VariantProps } from "class-variance-authority";
import type { Dialog } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from "react";
import type { LoadingProps } from "../../common/loading/type";
import type { RadiusProps } from "../../common/radius/type";
import type { sheetVariants } from "./variants";

export type SheetSide = NonNullable<VariantProps<typeof sheetVariants>["side"]>;

export type SheetOpenProps = Pick<
  ComponentPropsWithoutRef<typeof Dialog.Root>,
  "open" | "defaultOpen" | "onOpenChange"
>;

export type SheetDrag = { x: number; y: number; time: number; content: HTMLElement };

export interface SheetProps
  extends
    LoadingProps,
    RadiusProps,
    Omit<ComponentPropsWithoutRef<typeof Dialog.Content>, "asChild" | "title">,
    SheetOpenProps {
  title: ReactNode;
  description?: ReactNode;
  trigger?: ReactElement;
  side?: SheetSide;
}
