import type { Meta, StoryObj } from "@storybook/react-vite";
import { Container } from ".";

const meta = {
  component: Container,
  parameters: { layout: "fullscreen" },
  args: { children: <div className="bg-light py-4">Page content</div>, className: "bg-base" },
} satisfies Meta<typeof Container>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Start: Story = { args: { size: "sm", align: "start", gutter: "sm" } };
export const End: Story = { args: { size: "md", align: "end", gutter: "lg" } };
export const Full: Story = { args: { size: "full", gutter: "none" } };
export const AsMain: Story = { args: { asChild: true, children: <main>Page content</main> } };
