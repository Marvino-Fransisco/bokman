import type { Meta, StoryObj } from "@storybook/react-vite";
import { FormMessage } from ".";

const meta = { component: FormMessage, args: { children: "Enter a valid email address" } } satisfies Meta<
  typeof FormMessage
>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Error: Story = {};
export const Success: Story = { args: { variant: "success", children: "Saved" } };
export const Warning: Story = { args: { variant: "warning", children: "This email is already used" } };
