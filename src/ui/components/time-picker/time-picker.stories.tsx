import type { Meta, StoryObj } from "@storybook/react-vite";
import { TimePicker } from ".";

const meta = {
  component: TimePicker,
  args: { "aria-label": "Start time" },
} satisfies Meta<typeof TimePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Field: Story = {};
export const FieldFilled: Story = { args: { defaultValue: "14:30" } };
export const TwelveHour: Story = { args: { defaultValue: "14:30", hourCycle: 12 } };
export const ButtonTrigger: Story = { args: { variant: "button", defaultValue: "09:15" } };
export const IconTrigger: Story = { args: { variant: "icon" } };
export const Inline: Story = { args: { variant: "inline", defaultValue: "14:30", step: 15 } };
export const OfficeHours: Story = {
  args: { variant: "inline", defaultValue: "09:00", min: "09:00", max: "17:00", step: 30 },
};
export const Disabled: Story = { args: { defaultValue: "14:30", disabled: true } };
export const Loading: Story = { args: { loading: true } };
