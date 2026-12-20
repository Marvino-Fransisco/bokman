import { cva } from "class-variance-authority";

export const containerVariants = cva("w-full min-w-0", {
  variants: {
    size: {
      sm: "max-w-[40rem]",
      md: "max-w-3xl",
      lg: "max-w-5xl",
      xl: "max-w-7xl",
      full: "max-w-none",
    },
    gutter: {
      none: "",
      sm: "px-3 sm:px-4 lg:px-6",
      md: "px-4 sm:px-6 lg:px-8",
      lg: "px-5 sm:px-8 lg:px-10",
      xl: "px-6 sm:px-10 lg:px-12",
    },
    align: {
      start: "me-auto",
      center: "mx-auto",
      end: "ms-auto",
    },
  },
  defaultVariants: { size: "xl", gutter: "md", align: "center" },
});
