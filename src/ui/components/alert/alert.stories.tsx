import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertDescription } from "../alert-description";
import { AlertTitle } from "../alert-title";
import { Alert } from ".";

const meta = {
  component: Alert,
  args: {
    children: (
      <>
        <AlertTitle>Markets are closed</AlertTitle>
        <AlertDescription>Prices update again on Monday.</AlertDescription>
      </>
    ),
  },
} satisfies Meta<typeof Alert>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};
export const Success: Story = { args: { variant: "success" } };
export const Warning: Story = { args: { variant: "warning" } };
export const Destructive: Story = { args: { variant: "destructive" } };
