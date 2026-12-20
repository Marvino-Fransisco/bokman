import type { Meta, StoryObj } from "@storybook/react-vite";
import { Toggle } from ".";

const meta = { component: Toggle, args: { children: "Logarithmic" } } satisfies Meta<typeof Toggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { defaultPressed: true } };
export const Outline: Story = { args: { variant: "outline" } };
export const Disabled: Story = { args: { disabled: true } };
