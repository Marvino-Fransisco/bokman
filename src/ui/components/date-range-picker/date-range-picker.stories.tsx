import type { Meta, StoryObj } from "@storybook/react-vite";
import { DateRangePicker } from ".";

const presets = [
  { label: "This year", value: { start: "2026-01-01", end: "2026-12-31" } },
  { label: "First quarter", value: { start: "2026-01-01", end: "2026-03-31" } },
  { label: "March", value: { start: "2026-03-01", end: "2026-03-31" } },
];

const meta = {
  component: DateRangePicker,
  args: { defaultValue: { start: "2026-03-10", end: "2026-03-18" } },
} satisfies Meta<typeof DateRangePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Field: Story = {};
export const Empty: Story = { args: { defaultValue: undefined } };
export const WithPresets: Story = { args: { presets } };
export const ButtonTrigger: Story = { args: { variant: "button", presets } };
export const Inline: Story = { args: { variant: "inline", presets } };
export const OneMonth: Story = { args: { variant: "inline", months: 1 } };
export const Invalid: Story = { args: { defaultValue: { start: "2026-12-01", end: "2026-05-01" } } };
export const Disabled: Story = { args: { disabled: true } };
export const Loading: Story = { args: { loading: true } };
