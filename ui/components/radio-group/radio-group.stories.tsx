import type { Meta, StoryObj } from "@storybook/react-vite";
import { Label } from "../label";
import { RadioItem } from "../radio-item";
import { RadioGroup } from ".";

const meta = {
  component: RadioGroup,
  args: {
    name: "fetch",
    "aria-label": "Fetch",
    defaultValue: "daily",
    children: (
      <>
        <div className="flex items-center gap-2">
          <RadioItem id="daily" value="daily" />
          <Label htmlFor="daily">Once a day</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioItem id="manual" value="manual" />
          <Label htmlFor="manual">Only when I ask</Label>
        </div>
      </>
    ),
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
