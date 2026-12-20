import type { Meta, StoryObj } from "@storybook/react-vite";
import { Progress } from ".";

const meta = { component: Progress, args: { label: "Import", value: 60 } } satisfies Meta<typeof Progress>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Complete: Story = { args: { value: 100 } };
export const Indeterminate: Story = { args: { value: null } };
