import type { Meta } from "@storybook/react-vite";
import { InputGroupAction } from ".";
import { Input } from "../input";
import { InputGroup } from "../input-group";
import { InputGroupAddon } from "../input-group-addon";

export default { component: InputGroupAction } satisfies Meta<typeof InputGroupAction>;
export const Default = () => (
  <InputGroup>
    <InputGroupAddon>$</InputGroupAddon>
    <Input aria-label="Amount" />
    <InputGroupAction aria-label="Submit">→</InputGroupAction>
  </InputGroup>
);
