import type { LoadingProps } from "../../common/loading/type";
import type { Tabs } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { RadiusProps } from "../../common/radius/type";

export type TabItem = { value: string; label: ReactNode; content: ReactNode; disabled?: boolean };

export interface TabsProps
  extends LoadingProps, RadiusProps, Omit<ComponentPropsWithoutRef<typeof Tabs.Root>, "asChild" | "children"> {
  label: string;
  items: readonly TabItem[];
}
