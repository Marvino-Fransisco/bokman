import type { HTMLAttributes } from "react";
import type { RadiusProps } from "../../common/radius/type";

export interface SkeletonTextProps extends RadiusProps, HTMLAttributes<HTMLDivElement> {
  lines?: number;
}
