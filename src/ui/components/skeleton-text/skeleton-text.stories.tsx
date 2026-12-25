import type { Meta, StoryObj } from "@storybook/react-vite";
import { SkeletonText } from ".";

const meta = {
  component: SkeletonText,
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SkeletonText>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const OneLine: Story = { args: { lines: 1 } };
export const Paragraph: Story = { args: { lines: 6 } };
