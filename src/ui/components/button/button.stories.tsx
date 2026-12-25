import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "../icon";
import { Button } from ".";
import { DatePicker } from "../date-picker";
import { Input } from "../input";
import { SegmentedControl } from "../segmented-control";
import { SegmentedControlItem } from "../segmented-control-item";
import { Select } from "../select";
import { TimePicker } from "../time-picker";
import { Toggle } from "../toggle";

const meta = { component: Button, args: { children: "Fetch data" } } satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Solid: Story = {};
export const HeaderActions: Story = {
  args: { size: "xl" },
  render: (args) => (
    <div className="flex items-center gap-2">
      <Button {...args} variant="ghost">
        Log in
      </Button>
      <Button {...args} variant="solid">
        Join for free
      </Button>
    </div>
  ),
};
export const Outline: Story = { args: { variant: "outline" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Link: Story = { args: { variant: "link", children: "Forgot password?" } };
export const Destructive: Story = { args: { variant: "destructive" } };
export const Large: Story = { args: { size: "xl" } };
export const IconOnly: Story = {
  args: { size: "icon", "aria-label": "Add", children: <Icon name="plus" size={16} /> },
};
export const Disabled: Story = { args: { disabled: true } };
export const AsLink: Story = { args: { asChild: true, children: <a href="#top">A link that looks like a button</a> } };

const heights = { sm: 32, md: 36, lg: 40 } as const;

export const ControlHeights = {
  render: () => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} data-control-row={heights[size]} className="flex flex-wrap items-center gap-2">
          <Button size={size}>Button</Button>
          <Button size={size} variant="outline">
            Outline
          </Button>
          <Toggle size={size} variant="outline" aria-label="Toggle">
            Toggle
          </Toggle>
          <SegmentedControl size={size} aria-label="Period" defaultValue="day">
            <SegmentedControlItem value="day">Day</SegmentedControlItem>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
          </SegmentedControl>
          <Input size={size} aria-label="Name" placeholder="Input" className="w-32" />
          <Select size={size} aria-label="Market" placeholder="Select" options={[{ value: "a", label: "A" }]} />
          <DatePicker size={size} aria-label="Date" />
          <TimePicker size={size} aria-label="Time" />
        </div>
      ))}
    </div>
  ),
};
