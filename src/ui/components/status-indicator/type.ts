import type { toneOptions } from "../../common/tone/variants";

export type StatusIndicatorProps = React.ComponentPropsWithoutRef<"span"> & {
  tone?: keyof typeof toneOptions;
  busy?: boolean;
};
