import type { LoadingProps } from "../../common/loading/type";
import type { toneOptions } from "../../common/tone/variants";

export type BannerProps = LoadingProps &
  React.ComponentPropsWithoutRef<"div"> & {
    tone?: keyof typeof toneOptions;
    action?: React.ReactNode;
  };
