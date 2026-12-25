import type { LoadingProps } from "../../common/loading/type";
import type { VariantProps } from "class-variance-authority";
import type { Switch } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { switchVariants } from "./variants";

export interface SwitchProps
  extends
    LoadingProps,
    Omit<ComponentPropsWithoutRef<typeof Switch.Root>, "asChild" | "children">,
    VariantProps<typeof switchVariants> {}
