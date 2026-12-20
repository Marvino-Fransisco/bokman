import type { Accordion } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export type AccordionContentProps = Omit<ComponentPropsWithoutRef<typeof Accordion.Content>, "asChild">;
