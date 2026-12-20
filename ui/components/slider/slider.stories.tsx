import type { Meta, StoryObj } from "@storybook/react-vite";
import { Slider } from ".";

const meta = { component: Slider, args: { label: "Weight", defaultValue: [40] } } satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Range: Story = { args: { label: "Years", defaultValue: [20, 70] } };
export const Steps: Story = { args: { step: 25, defaultValue: [50] } };
export const Vertical: Story = { args: { orientation: "vertical" } };
export const Disabled: Story = { args: { disabled: true } };
