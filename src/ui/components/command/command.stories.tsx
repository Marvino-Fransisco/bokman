import type { Meta } from "@storybook/react-vite";
import { Command, type CommandItem } from ".";
import { Kbd } from "../kbd";

const palette: CommandItem[] = [
  { id: "us-cpi", label: "US Consumer Price Index", group: "Indicators", keywords: ["inflation", "CPIAUCSL"] },
  { id: "id-cpi", label: "Indonesia Consumer Price Index", group: "Indicators", keywords: ["inflation"] },
  { id: "jp-rate", label: "Japan Interest Rate", group: "Indicators", keywords: ["BoJ", "policy rate"] },
  { id: "us", label: "United States", group: "Countries", description: "North America" },
  { id: "id", label: "Indonesia", group: "Countries", description: "South-East Asia" },
  {
    id: "compare",
    label: "Compare indicators",
    group: "Actions",
    children: [
      { id: "compare-country", label: "Across countries" },
      { id: "compare-time", label: "Across periods" },
    ],
  },
  { id: "refresh", label: "Refresh data", group: "Actions", shortcut: "⌘ R" },
];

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
export const Palette = () => (
  <Command
    label="Search indicators, countries and actions"
    items={palette}
    recent={["jp-rate", "us-cpi"]}
    preview={(item) => (
      <>
        <strong>{item.label}</strong>
        <p className="text-muted">{item.description ?? item.group}</p>
      </>
    )}
    footer={
      <>
        <span>
          <Kbd>↑↓</Kbd> Navigate
        </span>
        <span>
          <Kbd>↵</Kbd> Open
        </span>
      </>
    }
  />
);
export const Loading = () => <Command label="Search" items={[]} filter={false} loading />;
export const Empty = () => <Command label="Find" items={[]} />;
