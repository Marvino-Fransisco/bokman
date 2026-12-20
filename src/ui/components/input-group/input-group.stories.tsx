import type { Meta } from "@storybook/react-vite";
import { InputGroup } from ".";
import { Label } from "../label";
import { InputGroupAddon } from "../input-group-addon";
import { Input } from "../input";
import { InputGroupAction } from "../input-group-action";

export default { component: InputGroup } satisfies Meta<typeof InputGroup>;
export const Default = () => (
  <div>
    <Label htmlFor="amount">Amount</Label>
    <InputGroup>
      <InputGroupAddon>$</InputGroupAddon>
      <Input id="amount" />
      <InputGroupAction aria-label="Submit">→</InputGroupAction>
    </InputGroup>
  </div>
);
