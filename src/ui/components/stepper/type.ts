import type { LoadingProps } from "../../common/loading/type";

export type StepperProps = LoadingProps &
  React.ComponentPropsWithoutRef<"ol"> & { steps: readonly string[]; current: number };
