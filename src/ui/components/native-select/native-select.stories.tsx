import type { Meta, StoryObj } from "@storybook/react-vite";
import { NativeOption } from "../native-option";
import { NativeSelect } from ".";

const meta = {
  component: NativeSelect,
  args: {
    "aria-label": "Market",
    children: (
      <>
        <NativeOption value="bonds">Bonds</NativeOption>
        <NativeOption value="gold">Gold</NativeOption>
      </>
    ),
  },
} satisfies Meta<typeof NativeSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Error: Story = { args: { variant: "error" } };
export const Disabled: Story = { args: { disabled: true } };
