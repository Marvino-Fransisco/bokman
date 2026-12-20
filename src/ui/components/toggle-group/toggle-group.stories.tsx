import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToggleGroupItem } from "../toggle-group-item";
import { ToggleGroup } from ".";

const meta = {
  component: ToggleGroup,
  args: {
    type: "single",
    "aria-label": "Range",
    children: (
      <>
        <ToggleGroupItem value="1y">1Y</ToggleGroupItem>
        <ToggleGroupItem value="5y">5Y</ToggleGroupItem>
        <ToggleGroupItem value="max" disabled>
          Max
        </ToggleGroupItem>
      </>
    ),
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Single: Story = { args: { type: "single", defaultValue: "1y" } };
export const Multiple: Story = { args: { type: "multiple", defaultValue: ["1y", "5y"] } };
export const Outline: Story = { args: { type: "single", variant: "outline", size: "lg" } };
