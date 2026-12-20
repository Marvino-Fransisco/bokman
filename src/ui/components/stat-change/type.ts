import type { toneOptions } from "../../common/tone/variants";

export type StatChangeProps = React.ComponentPropsWithoutRef<"span"> & {
  direction: "up" | "down" | "flat";
  tone?: keyof typeof toneOptions;
};
