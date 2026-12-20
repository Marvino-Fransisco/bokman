import type { Meta } from "@storybook/react-vite";
import { InputGroupAddon } from ".";
import { InputGroup } from "../input-group";
import { Input } from "../input";

export default { component: InputGroupAddon } satisfies Meta<typeof InputGroupAddon>;
export const Default = () => (
  <InputGroup>
    <Input aria-label="Rate" />
    <InputGroupAddon>%</InputGroupAddon>
  </InputGroup>
);
