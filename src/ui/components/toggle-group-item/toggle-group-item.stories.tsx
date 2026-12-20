import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToggleGroup } from "../toggle-group";
import { ToggleGroupItem } from ".";

const meta = {
  component: ToggleGroupItem,
  args: { value: "1y", children: "1Y" },
  decorators: [
    (Story) => (
      <ToggleGroup type="single" aria-label="Range">
        <Story />
      </ToggleGroup>
    ),
  ],
} satisfies Meta<typeof ToggleGroupItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
