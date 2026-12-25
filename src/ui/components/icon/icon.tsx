import { forwardRef } from "react";
import { cn } from "../../util";
import { ICON_SIZE, ICON_STROKE, ICON_VIEWBOX, ICONS } from "./constants";
import type { IconProps } from "./type";

export const Icon = forwardRef<SVGSVGElement, IconProps>(
  ({ name, size = ICON_SIZE, strokeWidth = ICON_STROKE, label, className, ...props }, ref) => {
    return (
      <svg
        ref={ref}
        viewBox={ICON_VIEWBOX}
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="square"
        strokeLinejoin="miter"
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        data-icon={name}
        className={cn("shrink-0", className)}
        {...props}
      >
        <path d={ICONS[name]} />
      </svg>
    );
  },
);

Icon.displayName = "Icon";
