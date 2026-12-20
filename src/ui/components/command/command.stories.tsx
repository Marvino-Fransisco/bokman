import type { Meta } from "@storybook/react-vite";
import { Command } from ".";

export default { component: Command } satisfies Meta<typeof Command>;
export const Default = () => (
  <Command
    label="Search"
    items={[
      { id: "a", label: "Open", group: "File", shortcut: "⌘ O" },
      { id: "b", label: "Copy", group: "Edit", shortcut: "⌘ C" },
    ]}
  />
);
export const Empty = () => <Command label="Find" items={[]} />;
