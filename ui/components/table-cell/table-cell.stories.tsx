import type { Meta, StoryObj } from "@storybook/react-vite";
import { Table } from "../table";
import { TableBody } from "../table-body";
import { TableRow } from "../table-row";
import { TableCell } from ".";

const meta = {
  component: TableCell,
  args: { children: "3.6%" },
  decorators: [
    (Story) => (
      <Table aria-label="Yields">
        <TableBody>
          <TableRow>
            <Story />
          </TableRow>
        </TableBody>
      </Table>
    ),
  ],
} satisfies Meta<typeof TableCell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
