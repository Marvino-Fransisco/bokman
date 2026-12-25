import type { LoadingProps } from "../../common/loading/type";
import type { toneOptions } from "../../common/tone/variants";

export type StatusIndicatorProps = LoadingProps &
  React.ComponentPropsWithoutRef<"span"> & {
    tone?: keyof typeof toneOptions;
    busy?: boolean;
  };
