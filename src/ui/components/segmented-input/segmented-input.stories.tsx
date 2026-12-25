import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SegmentedInput, type SegmentedInputSegment } from ".";

const initial: SegmentedInputSegment[] = [
  { kind: "number", key: "area", label: "Area code", value: "", min: 0, max: 999, length: 3, placeholder: "000" },
  { kind: "literal", key: "dash", text: "-" },
  { kind: "number", key: "number", label: "Number", value: "", min: 0, max: 9999, length: 4, placeholder: "0000" },
  { kind: "literal", key: "space", text: " " },
  { kind: "choice", key: "kind", label: "Kind", value: "", options: ["Home", "Work"], placeholder: "Kind" },
];

const meta = {
  component: SegmentedInput,
  args: { "aria-label": "Extension", segments: initial, onSegmentChange: () => undefined },
  render: (args) => {
    const [values, setValues] = useState<Record<string, string>>({});

    return (
      <SegmentedInput
        {...args}
        segments={args.segments.map((segment) =>
          segment.kind === "literal" ? segment : { ...segment, value: values[segment.key] ?? segment.value },
        )}
        onSegmentChange={(key, value) => setValues({ ...values, [key]: value })}
      />
    );
  },
} satisfies Meta<typeof SegmentedInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invalid: Story = { args: { invalid: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Loading: Story = { args: { loading: true } };
