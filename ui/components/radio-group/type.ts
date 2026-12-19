import type { RadioGroup } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export interface RadioGroupProps extends Omit<ComponentPropsWithoutRef<typeof RadioGroup.Root>, "asChild"> {
  name: string;
}
