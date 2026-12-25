import type { LoadingProps } from "../../common/loading/type";
import type { Accordion } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export type AccordionItemProps = LoadingProps & Omit<ComponentPropsWithoutRef<typeof Accordion.Item>, "asChild">;
