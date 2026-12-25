import type { Meta, StoryObj } from "@storybook/react-vite";
import { DatePicker } from ".";

const meta = {
  component: DatePicker,
  args: { "aria-label": "Observation date" },
} satisfies Meta<typeof DatePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Field: Story = {};
export const FieldFilled: Story = { args: { defaultValue: "2026-03-18" } };
export const ButtonTrigger: Story = { args: { variant: "button", defaultValue: "2026-03-18" } };
export const ButtonEmpty: Story = { args: { variant: "button" } };
export const IconTrigger: Story = { args: { variant: "icon" } };
export const Inline: Story = { args: { variant: "inline", defaultValue: "2026-03-18" } };
export const Limited: Story = { args: { defaultValue: "2026-03-18", min: "2026-03-05", max: "2026-03-25" } };
export const Invalid: Story = { args: { variant: "button", invalid: true } };
export const Disabled: Story = { args: { defaultValue: "2026-03-18", disabled: true } };
export const Loading: Story = { args: { loading: true } };
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <DatePicker {...args} size="sm" />
      <DatePicker {...args} size="md" />
      <DatePicker {...args} size="lg" />
    </div>
  ),
};
