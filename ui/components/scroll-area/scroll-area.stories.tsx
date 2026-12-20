import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea } from ".";

const RELEASES = Array.from({ length: 30 }, (_, index) => `Release ${index + 1}`);

const meta = {
  component: ScrollArea,
  args: {
    label: "Releases",
    className: "h-40 w-64 rounded-lg border border-border",
    children: (
      <ul className="p-3 text-sm">
        {RELEASES.map((release) => (
          <li key={release} className="py-1">
            {release}
          </li>
        ))}
      </ul>
    ),
  },
} satisfies Meta<typeof ScrollArea>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AlwaysVisible: Story = { args: { type: "always" } };
