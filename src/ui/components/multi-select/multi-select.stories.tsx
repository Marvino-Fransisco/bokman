import type { Meta } from "@storybook/react-vite";
import { MultiSelect } from ".";

export default { component: MultiSelect } satisfies Meta<typeof MultiSelect>;
export const Default = () => (
  <MultiSelect
    label="Country"
    options={[
      { id: "us", label: "United States" },
      { id: "jp", label: "Japan" },
      { id: "id", label: "Indonesia" },
    ]}
    defaultValue={["us"]}
  />
);
export const Empty = () => <MultiSelect label="Country" options={[]} />;
