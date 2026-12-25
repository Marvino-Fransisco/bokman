import type { LoadingProps } from "../../common/loading/type";
import type { ToggleGroup } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { ToggleVariantProps } from "../toggle";

export type ToggleGroupProps = LoadingProps & ComponentPropsWithoutRef<typeof ToggleGroup.Root> & ToggleVariantProps;
