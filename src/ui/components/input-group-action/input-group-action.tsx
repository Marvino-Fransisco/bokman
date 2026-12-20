import { forwardRef } from "react";
import { cn } from "../../util";
import { Button } from "../button";
import type { InputGroupActionProps } from "./type";

export const InputGroupAction = forwardRef<HTMLButtonElement, InputGroupActionProps>(({ className, ...props }, ref) => {
  return (
    <Button type="button" variant="ghost" size="icon" ref={ref} className={cn("shrink-0", className)} {...props} />
  );
});
InputGroupAction.displayName = "InputGroupAction";
