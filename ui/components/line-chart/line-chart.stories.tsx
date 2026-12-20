import type { Meta, StoryObj } from "@storybook/react-vite";
import { LineChart } from ".";

const points = [3.1, 3.4, 3.2, 3.9, 4.2, 3.8, 3.5, 3.7].map((value, month) => ({
  date: `2026-0${month + 1}-01`,
  value,
}));

const meta = {
  component: LineChart,
  args: {
    label: "CPI inflation",
    series: [{ name: "CPI inflation", points }],
    formatValue: (value: number) => `${value.toFixed(1)}%`,
  },
} satisfies Meta<typeof LineChart>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithBands: Story = {
  args: {
    bands: [
      { label: "Down case", from: null, to: 3.2 },
      { label: "Base case", from: 3.2, to: 3.8 },
      { label: "Up case", from: 3.8, to: null },
    ],
  },
};
