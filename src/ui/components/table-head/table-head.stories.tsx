import type { Meta, StoryObj } from "@storybook/react-vite";
import { Table } from "../table";
import { TableHeader } from "../table-header";
import { TableRow } from "../table-row";
import { TableHead } from ".";

const meta = {
  component: TableHead,
  args: { children: "Yield" },
  decorators: [
    (Story) => (
      <Table aria-label="Yields">
        <TableHeader>
          <TableRow>
            <Story />
          </TableRow>
        </TableHeader>
      </Table>
    ),
  ],
} satisfies Meta<typeof TableHead>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Sortable: Story = { args: { onSort: () => undefined } };
export const Ascending: Story = { args: { sort: "ascending", onSort: () => undefined } };
export const Menu: Story = {
  args: { menu: true, onSortChange: () => undefined, onFilterChange: () => undefined, onHide: () => undefined },
};
export const MenuActive: Story = {
  args: {
    menu: true,
    sort: "descending",
    filter: "4.",
    onSortChange: () => undefined,
    onFilterChange: () => undefined,
  },
};
export const MenuWithActions: Story = {
  args: {
    menu: true,
    onSortChange: () => undefined,
    menuItems: [
      { id: "pin", label: "Pin column", icon: "pin", onSelect: () => undefined },
      { id: "copy", label: "Copy values", icon: "copy", onSelect: () => undefined },
    ],
  },
};
export const Loading: Story = { args: { loading: true } };
