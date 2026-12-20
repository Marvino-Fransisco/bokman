import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from ".";

const meta = { component: Card, args: { children: "Unemployment 4.0%" } } satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Interactive: Story = { args: { interactive: true, tabIndex: 0, role: "button" } };

export const Default: Story = {};
export const Surfaces: Story = {
  render: () => (
    <Card elevation="background">
      Canvas
      <Card elevation="base">
        Base
        <Card elevation="light">Nested surface</Card>
        <Card elevation="transparent">Transparent</Card>
      </Card>
    </Card>
  ),
};
export const Muted: Story = { args: { variant: "muted" } };
export const Large: Story = { args: { size: "lg" } };
