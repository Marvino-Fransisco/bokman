import type { Meta, StoryObj } from "@storybook/react-vite";
import { TimeField } from ".";

const meta = {
  component: TimeField,
  args: { "aria-label": "Start time" },
} satisfies Meta<typeof TimeField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: "14:30" } };
export const TwelveHour: Story = { args: { defaultValue: "14:30", hourCycle: 12 } };
export const OutOfRange: Story = { args: { defaultValue: "07:00", min: "09:00", max: "17:00" } };
export const Disabled: Story = { args: { defaultValue: "14:30", disabled: true } };
export const Loading: Story = { args: { loading: true } };
