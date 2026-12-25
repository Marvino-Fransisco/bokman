import type { LoadingProps } from "../../common/loading/type";
import type { ToggleGroupProps } from "../toggle-group";

export type SegmentedControlProps = LoadingProps & Omit<Extract<ToggleGroupProps, { type: "single" }>, "type">;
