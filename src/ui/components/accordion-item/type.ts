import type { Accordion } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export type AccordionItemProps = Omit<ComponentPropsWithoutRef<typeof Accordion.Item>, "asChild">;
