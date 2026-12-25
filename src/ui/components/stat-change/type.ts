import type { LoadingProps } from "../../common/loading/type";
import type { toneOptions } from "../../common/tone/variants";

export type StatChangeProps = LoadingProps &
  React.ComponentPropsWithoutRef<"span"> & {
    direction: "up" | "down" | "flat";
    tone?: keyof typeof toneOptions;
  };
