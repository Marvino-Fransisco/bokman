import type { Meta, StoryObj } from "@storybook/react-vite";
import { Table } from "../table";
import { TableCell } from "../table-cell";
import { TableRow } from "../table-row";
import { TableBody } from ".";

const meta = {
  component: TableBody,
  args: {
    children: (
      <TableRow>
        <TableCell>2 years</TableCell>
        <TableCell>3.6%</TableCell>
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
} satisfies Meta<typeof TableBody>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
