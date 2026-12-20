import type { Meta, StoryObj } from "@storybook/react-vite";
import { FormMessage } from "../form-message";
import { Input } from "../input";
import { Label } from "../label";
import { FormField } from ".";

const meta = {
  component: FormField,
  args: {
    children: (
      <>
        <Label htmlFor="email">Email address</Label>
        <Input id="email" type="email" />
      </>
    ),
  },
} satisfies Meta<typeof FormField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Error: Story = {
  args: {
    state: "error",
    children: (
      <>
        <Label htmlFor="email">Email address</Label>
        <Input id="email" type="email" defaultValue="name" aria-describedby="email-message" />
        <FormMessage id="email-message">Enter a valid email address</FormMessage>
      </>
    ),
  },
};
