import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { FilterBar, matchFilters, type FilterBarField, type FilterBarFilter } from ".";
import { Button } from "../button";

const fields: FilterBarField[] = [
  { key: "country", label: "Country" },
  {
    key: "frequency",
    label: "Frequency",
    type: "select",
    options: [
      { id: "monthly", label: "Monthly" },
      { id: "quarterly", label: "Quarterly" },
    ],
  },
  { key: "latest", label: "Latest", type: "number" },
];

const rows = [
  { country: "United States", frequency: "monthly", latest: 3.2 },
  { country: "Japan", frequency: "monthly", latest: 2.6 },
  { country: "Indonesia", frequency: "quarterly", latest: 5.1 },
];

const initial: FilterBarFilter[] = [
  { id: "frequency:equals:monthly:", field: "frequency", operator: "equals", value: "monthly" },
  { id: "latest:between:2:4", field: "latest", operator: "between", value: "2", to: "4" },
];

export default { component: FilterBar } satisfies Meta<typeof FilterBar>;

export const Default = () => {
  const [filters, setFilters] = useState(initial);

  return (
    <FilterBar
      fields={fields}
      value={filters}
      onValueChange={setFilters}
      count={rows.filter((row) => matchFilters(row, filters)).length}
      actions={<Button variant="outline">Save view</Button>}
    />
  );
};

export const Empty = () => <FilterBar fields={fields} count={3} />;
