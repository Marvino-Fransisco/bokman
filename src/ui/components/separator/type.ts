import type { LoadingProps } from "../../common/loading/type";
import type { Separator } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export type SeparatorProps = LoadingProps &
  Omit<ComponentPropsWithoutRef<typeof Separator.Root>, "asChild" | "children">;
