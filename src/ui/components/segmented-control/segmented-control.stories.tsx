import type { Meta } from "@storybook/react-vite";
import { SegmentedControl } from ".";
import { SegmentedControlItem } from "../segmented-control-item";

export default { component: SegmentedControl } satisfies Meta<typeof SegmentedControl>;
export const Default = () => (
  <SegmentedControl aria-label="Period" defaultValue="1m">
    <SegmentedControlItem value="1m">1M</SegmentedControlItem>
    <SegmentedControlItem value="1y">1Y</SegmentedControlItem>
  </SegmentedControl>
);
