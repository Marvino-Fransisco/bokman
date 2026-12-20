import { forwardRef } from "react";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import type { InputGroupProps } from "./type";

export const InputGroup = forwardRef<HTMLDivElement, InputGroupProps>(({ radius, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "flex min-w-0 items-center border border-border bg-light px-2 text-sm focus-within:ring-1 focus-within:ring-primary has-[[aria-invalid=true]]:border-error has-[[aria-invalid=true]]:ring-error [&>input]:min-w-0 [&>input]:flex-1 [&>input]:border-0 [&>input]:bg-transparent [&>input:focus-visible]:ring-0",
        radiusVariants({ radius }),
        className,
      )}
      {...props}
    />
  );
});
InputGroup.displayName = "InputGroup";
