import type { ToggleGroup } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export type ToggleGroupItemProps = Omit<ComponentPropsWithoutRef<typeof ToggleGroup.Item>, "asChild">;
