import type { LoadingProps } from "../../common/loading/type";

export type RelativeTimeProps = LoadingProps &
  Omit<React.ComponentPropsWithoutRef<"time">, "children" | "dateTime"> & {
    date: string | number | Date;
    now?: string | number | Date;
    locale?: string;
    live?: boolean;
  };
