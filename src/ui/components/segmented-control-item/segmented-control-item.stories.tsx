import type { Meta } from "@storybook/react-vite";
import { SegmentedControlItem } from ".";
import { SegmentedControl } from "../segmented-control";

export default { component: SegmentedControlItem } satisfies Meta<typeof SegmentedControlItem>;
export const Default = () => (
  <SegmentedControl aria-label="Mode" defaultValue="line">
    <SegmentedControlItem value="line">Line</SegmentedControlItem>
    <SegmentedControlItem value="bars" disabled>
      Bars
    </SegmentedControlItem>
  </SegmentedControl>
);
