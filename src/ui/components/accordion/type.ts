import type { LoadingProps } from "../../common/loading/type";
import type { Accordion } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export type AccordionProps = LoadingProps & ComponentPropsWithoutRef<typeof Accordion.Root>;
