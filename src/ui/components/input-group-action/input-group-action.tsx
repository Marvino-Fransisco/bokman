import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Button } from "../button";
import type { InputGroupActionProps } from "./type";

export const InputGroupAction = forwardRef<HTMLButtonElement, InputGroupActionProps>(
  ({ loading, className, ...props }, ref) => {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        ref={ref}
        className={cn(resolveLoadingClass(loading), "shrink-0", className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);
InputGroupAction.displayName = "InputGroupAction";
