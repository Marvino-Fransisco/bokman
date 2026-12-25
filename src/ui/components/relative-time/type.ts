export type RelativeTimeProps = Omit<React.ComponentPropsWithoutRef<"time">, "children" | "dateTime"> & {
  date: string | number | Date;
  now?: string | number | Date;
  locale?: string;
  live?: boolean;
};
