import type { Label } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { VariantProps } from "class-variance-authority";
import type { labelVariants } from "./variants";

export type LabelVariantProps = VariantProps<typeof labelVariants>;

export interface LabelProps extends ComponentPropsWithoutRef<typeof Label.Root>, LabelVariantProps {}
