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

export const WithTotals: Story = {
  render: function WithTotals() {
    const [size, setSize] = useState(10);
    const [page, setPage] = useState(1);

    return (
      <Pagination
        total={123}
        pageSize={size}
        page={page}
        pageCount={Math.ceil(123 / size)}
        onPageChange={setPage}
        onPageSizeChange={(value) => {
          setPage(1);
          setSize(value);
        }}
      />
    );
  },
};
export const FirstPage: Story = {};
export const Middle: Story = { args: { page: 6 } };
export const Short: Story = { args: { pageCount: 3 } };
