import type { Meta, StoryObj } from "@storybook/react-vite";
import { NativeSelect } from "../native-select";
import { NativeOption } from ".";

const meta = {
  component: NativeOption,
  args: { value: "bonds", children: "Bonds" },
  decorators: [
    (Item) => (
      <NativeSelect aria-label="Market">
        <Item />
      </NativeSelect>
    ),
  ],
} satisfies Meta<typeof NativeOption>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
