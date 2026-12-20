import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select } from ".";

const meta = {
  component: Select,
  args: {
    "aria-label": "Market",
    placeholder: "Choose a market",
    options: [
      { value: "stocks", label: "Stocks" },
      { value: "bonds", label: "Bonds" },
      { value: "gold", label: "Gold", disabled: true },
    ],
  },
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Selected: Story = { args: { defaultValue: "bonds" } };
export const Error: Story = { args: { variant: "error" } };
export const Disabled: Story = { args: { disabled: true } };
