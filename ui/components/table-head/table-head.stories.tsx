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
