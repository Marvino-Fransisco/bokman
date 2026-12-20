import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from ".";

const meta = { component: Skeleton, args: { "aria-hidden": true, className: "h-4 w-48" } } satisfies Meta<
  typeof Skeleton
>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Line: Story = {};
export const Block: Story = { args: { className: "h-24 w-full" } };
