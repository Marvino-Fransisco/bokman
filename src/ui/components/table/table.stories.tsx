import type { Meta, StoryObj } from "@storybook/react-vite";
import { TableBody } from "../table-body";
import { TableCell } from "../table-cell";
import { TableHead } from "../table-head";
import { TableHeader } from "../table-header";
import { TableRow } from "../table-row";
import { Table } from ".";

const meta = {
  component: Table,
  args: {
    "aria-label": "Yields",
    children: (
      <>
        <TableHeader>
          <TableRow>
            <TableHead>Bond</TableHead>
            <TableHead>Yield</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>2 years</TableCell>
            <TableCell>3.6%</TableCell>
          </TableRow>
          <TableRow selected>
            <TableCell>10 years</TableCell>
            <TableCell>4.1%</TableCell>
          </TableRow>
        </TableBody>
      </>
    ),
  },
} satisfies Meta<typeof Table>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const HiddenColumnLabel: Story = {
  args: {
    className: "min-w-[56rem]",
    children: (
      <>
        <TableHeader>
          <TableRow>
            <TableHead>Bond</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>2 years</TableCell>
            <TableCell>Remove</TableCell>
          </TableRow>
        </TableBody>
      </>
    ),
  },
};
