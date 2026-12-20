import type { Separator } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export type SeparatorProps = Omit<ComponentPropsWithoutRef<typeof Separator.Root>, "asChild" | "children">;
