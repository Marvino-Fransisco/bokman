import type { Meta, StoryObj } from "@storybook/react-vite";
import { Calendar } from ".";

const meta = {
  component: Calendar,
  args: { defaultValue: "2026-03-18" },
} satisfies Meta<typeof Calendar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Range: Story = { args: { mode: "range", defaultRange: { start: "2026-03-10", end: "2026-03-18" } } };
export const TwoMonths: Story = {
  args: { mode: "range", months: 2, defaultRange: { start: "2026-03-24", end: "2026-04-06" } },
};
export const Limited: Story = { args: { min: "2026-03-05", max: "2026-03-25" } };
export const WeekendsDisabled: Story = {
  args: { isDateDisabled: (date) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay()) },
};
export const SundayFirst: Story = { args: { weekStartsOn: 0, locale: "en-US" } };
export const Indonesian: Story = { args: { locale: "id-ID" } };
export const Loading: Story = { args: { loading: true } };
