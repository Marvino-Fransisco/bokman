import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToastProvider } from "../toast-provider";
import { Toast } from ".";

const meta = {
  component: Toast,
  args: { title: "Thesis saved", description: "Swipe right to dismiss.", duration: Infinity },
  decorators: [
    (Story) => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    ),
  ],
} satisfies Meta<typeof Toast>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};
export const Success: Story = { args: { variant: "success" } };
export const Warning: Story = { args: { variant: "warning", title: "Data is two days old" } };
export const Destructive: Story = { args: { variant: "destructive", title: "The thesis was not saved" } };
export const WithAction: Story = { args: { action: { label: "Undo", onSelect: () => undefined } } };
