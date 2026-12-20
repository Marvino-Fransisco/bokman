import type { Accordion } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { RadiusProps } from "../../common/radius/type";

export type AccordionTriggerProps = RadiusProps & Omit<ComponentPropsWithoutRef<typeof Accordion.Trigger>, "asChild">;
