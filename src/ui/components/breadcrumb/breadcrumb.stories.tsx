import type { Meta, StoryObj } from "@storybook/react-vite";
import { BreadcrumbItem } from "../breadcrumb-item";
import { Breadcrumb } from ".";

const meta = {
  component: Breadcrumb,
  args: {
    children: (
      <>
        <BreadcrumbItem href="#home">Home</BreadcrumbItem>
        <BreadcrumbItem href="#macro">Macro</BreadcrumbItem>
        <BreadcrumbItem current>Rates</BreadcrumbItem>
      </>
    ),
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
