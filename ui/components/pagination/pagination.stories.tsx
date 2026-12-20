import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Pagination } from ".";

const meta = {
  component: Pagination,
  args: { page: 1, pageCount: 12, onPageChange: () => undefined },
  render: function Controlled(args) {
    const [page, setPage] = useState(args.page);

    return <Pagination {...args} page={page} onPageChange={setPage} />;
  },
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FirstPage: Story = {};
export const Middle: Story = { args: { page: 6 } };
export const Short: Story = { args: { pageCount: 3 } };
