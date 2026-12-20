import type { toneOptions } from "../../common/tone/variants";

export type BannerProps = React.ComponentPropsWithoutRef<"div"> & {
  tone?: keyof typeof toneOptions;
  action?: React.ReactNode;
};
