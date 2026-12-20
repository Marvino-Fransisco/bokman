import type { Meta, StoryObj } from "@storybook/react-vite";
import { Table } from "../table";
import { TableHead } from "../table-head";
import { TableRow } from "../table-row";
import { TableHeader } from ".";

const meta = {
  component: TableHeader,
  args: {
    children: (
      <TableRow>
        <TableHead>Bond</TableHead>
        <TableHead>Yield</TableHead>
      </TableRow>
    ),
  },
  decorators: [
    (Story) => (
      <Table aria-label="Yields">
        <Story />
      </Table>
    ),
  ],
} satisfies Meta<typeof TableHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
