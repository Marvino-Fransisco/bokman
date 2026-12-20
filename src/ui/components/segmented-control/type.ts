import type { ToggleGroupProps } from "../toggle-group";

export type SegmentedControlProps = Omit<Extract<ToggleGroupProps, { type: "single" }>, "type">;
