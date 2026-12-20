import type { Meta } from "@storybook/react-vite";
import { Combobox } from ".";

export default { component: Combobox } satisfies Meta<typeof Combobox>;
export const Default = () => (
  <Combobox
    label="Country"
    options={[
      { id: "us", label: "United States" },
      { id: "jp", label: "Japan" },
      { id: "id", label: "Indonesia" },
    ]}
    defaultValue="us"
  />
);
export const Empty = () => <Combobox label="Country" options={[]} />;
