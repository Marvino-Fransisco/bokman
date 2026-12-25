import type { Meta } from "@storybook/react-vite";
import { DataTable } from ".";

export default { component: DataTable } satisfies Meta<typeof DataTable>;
export const Default = () => (
  <DataTable
    label="City"
    defaultPageSize={2}
    columns={[
      { key: "city", label: "City" },
      { key: "count", label: "Count" },
    ]}
    rows={[
      { id: "1", city: "London", count: 3 },
      { id: "2", city: "Paris", count: 1 },
      { id: "3", city: "Berlin", count: 2 },
    ]}
  />
);
export const Empty = () => <DataTable label="Cities" columns={[{ key: "city", label: "City" }]} rows={[]} />;
export const Loading = () => (
  <DataTable
    loading
    label="Cities"
    columns={[
      { key: "city", label: "City" },
      { key: "count", label: "Count" },
    ]}
    rows={[]}
  />
);
export const WithoutColumnMenu = () => (
  <DataTable
    label="Cities"
    columnMenu={false}
    columns={[
      { key: "city", label: "City" },
      { key: "count", label: "Count" },
    ]}
    rows={[
      { id: "1", city: "London", count: 3 },
      { id: "2", city: "Paris", count: 1 },
    ]}
  />
);
