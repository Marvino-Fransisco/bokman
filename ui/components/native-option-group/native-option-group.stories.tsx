import type { Meta, StoryObj } from "@storybook/react-vite";
import { NativeOption } from "../native-option";
import { NativeSelect } from "../native-select";
import { NativeOptionGroup } from ".";

const meta = {
  component: NativeOptionGroup,
  args: { label: "Rates", children: <NativeOption value="bonds">Bonds</NativeOption> },
  decorators: [
    (Item) => (
      <NativeSelect aria-label="Market">
        <Item />
      </NativeSelect>
    ),
  ],
} satisfies Meta<typeof NativeOptionGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
