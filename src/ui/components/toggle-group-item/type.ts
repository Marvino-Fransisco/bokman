import type { LoadingProps } from "../../common/loading/type";
import type { ToggleGroup } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export type ToggleGroupItemProps = LoadingProps & Omit<ComponentPropsWithoutRef<typeof ToggleGroup.Item>, "asChild">;
