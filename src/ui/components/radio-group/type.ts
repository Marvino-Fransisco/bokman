import type { LoadingProps } from "../../common/loading/type";
import type { RadioGroup } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export interface RadioGroupProps
  extends LoadingProps, Omit<ComponentPropsWithoutRef<typeof RadioGroup.Root>, "asChild"> {
  name: string;
}
