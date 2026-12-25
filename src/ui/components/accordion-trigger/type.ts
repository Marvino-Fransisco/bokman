import type { LoadingProps } from "../../common/loading/type";
import type { Accordion } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { RadiusProps } from "../../common/radius/type";

export type AccordionTriggerProps = LoadingProps &
  RadiusProps &
  Omit<ComponentPropsWithoutRef<typeof Accordion.Trigger>, "asChild">;
