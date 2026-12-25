"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { resolveFormFieldVariant, useFormField } from "../form-field";
import type { SwitchProps } from "./type";
import { switchVariants } from "./variants";

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  ({ loading, className, radius, variant, ...props }, ref) => {
    const state = useFormField()?.state;
    const resolvedVariant = variant ?? resolveFormFieldVariant(state, { error: "error" });

    return (
      <SwitchPrimitive.Root
        ref={ref}
        aria-invalid={state === "error"}
        className={cn(resolveLoadingClass(loading), switchVariants({ radius, variant: resolvedVariant }), className)}
        {...resolveLoading(loading)}
        {...props}
      >
        <span className="h-5 w-9 rounded-[inherit] border-2 border-transparent">
          <SwitchPrimitive.Thumb className="block h-4 w-4 rounded-[inherit] bg-base shadow-sm transition-[translate,width] duration-150 ease-out group-enabled:group-active:w-5 data-[state=checked]:translate-x-4 group-enabled:group-active:data-[state=checked]:translate-x-3 motion-reduce:transition-none" />
        </span>
      </SwitchPrimitive.Root>
    );
  },
);

Switch.displayName = "Switch";
