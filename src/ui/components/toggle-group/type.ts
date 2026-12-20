import type { ToggleGroup } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { ToggleVariantProps } from "../toggle";

export type ToggleGroupProps = ComponentPropsWithoutRef<typeof ToggleGroup.Root> & ToggleVariantProps;
