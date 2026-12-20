import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from ".";

const meta = { component: Avatar, args: { name: "Ada Lovelace" } } satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Fallback: Story = {};
export const Initials: Story = { args: { fallback: "AL", size: "lg" } };
export const Image: Story = {
  args: {
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Crect width='8' height='8' fill='teal'/%3E%3C/svg%3E",
  },
};
