import type { Accordion } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export type AccordionTriggerProps = Omit<ComponentPropsWithoutRef<typeof Accordion.Trigger>, "asChild">;
