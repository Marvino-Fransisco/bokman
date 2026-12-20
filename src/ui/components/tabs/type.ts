import type { Tabs } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type TabItem = { value: string; label: ReactNode; content: ReactNode; disabled?: boolean };

export interface TabsProps extends Omit<ComponentPropsWithoutRef<typeof Tabs.Root>, "asChild" | "children"> {
  label: string;
  items: readonly TabItem[];
}
