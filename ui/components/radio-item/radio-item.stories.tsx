import type { Meta, StoryObj } from "@storybook/react-vite";
import { RadioGroup } from "../radio-group";
import { RadioItem } from ".";

const meta = {
  component: RadioItem,
  args: { value: "daily", "aria-label": "Once a day" },
  decorators: [
    (Item) => (
      <RadioGroup name="fetch" aria-label="Fetch" defaultValue="daily">
        <Item />
      </RadioGroup>
    ),
  ],
} satisfies Meta<typeof RadioItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Selected: Story = {};
export const Unselected: Story = { args: { value: "manual" } };
export const Error: Story = { args: { variant: "error" } };
export const Disabled: Story = { args: { disabled: true } };
