import type { Meta, StoryObj } from "@storybook/react-vite";
import { Table } from "../table";
import { TableBody } from "../table-body";
import { TableCell } from "../table-cell";
import { TableRow } from ".";

const meta = {
  component: TableRow,
  args: {
    children: (
      <>
        <TableCell>2 years</TableCell>
        <TableCell>3.6%</TableCell>
      </>
    ),
  },
  decorators: [
    (Story) => (
      <Table aria-label="Yields">
        <TableBody>
          <Story />
        </TableBody>
      </Table>
    ),
  ],
} satisfies Meta<typeof TableRow>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Selected: Story = { args: { selected: true } };
