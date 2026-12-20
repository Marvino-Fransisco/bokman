import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs } from ".";

const meta = {
  component: Tabs,
  args: {
    label: "Market",
    items: [
      { value: "stocks", label: "Stocks", content: "Earnings against rates" },
      { value: "bonds", label: "Bonds", content: "Short-end yields and the Fed" },
      { value: "gold", label: "Gold", content: "Real yields", disabled: true },
    ],
  },
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SecondTab: Story = { args: { defaultValue: "bonds" } };
