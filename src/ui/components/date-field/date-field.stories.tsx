import type { Meta, StoryObj } from "@storybook/react-vite";
import { DateField } from ".";

const meta = {
  component: DateField,
  args: { "aria-label": "Observation date" },
} satisfies Meta<typeof DateField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: "2026-03-18" } };
export const American: Story = { args: { defaultValue: "2026-03-18", locale: "en-US" } };
export const OutOfRange: Story = { args: { defaultValue: "2026-03-18", max: "2026-01-01" } };
export const Disabled: Story = { args: { defaultValue: "2026-03-18", disabled: true } };
export const Loading: Story = { args: { loading: true } };
