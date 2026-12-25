import type { Meta } from "@storybook/react-vite";
import { DataGrid, type DataGridColumn, type DataGridRow } from ".";
import { Button } from "../button";

const CATEGORIES = ["Inflation", "Employment", "Growth", "Rates"];

const columns: DataGridColumn[] = [
  { key: "name", label: "Indicator", pin: true, filter: true, width: 180 },
  { key: "category", label: "Category", group: true, filter: true },
  { key: "latest", label: "Latest", align: "end", filter: true, width: 120 },
  {
    key: "change",
    label: "Change",
    align: "end",
    width: 120,
    tone: (row) => (Number(row["change"]) < 0 ? "error" : "success"),
  },
  { key: "frequency", label: "Frequency" },
];

const rows: DataGridRow[] = Array.from({ length: 400 }, (_, index) => ({
  id: "series-" + index,
  name: "Series " + (index + 1),
  category: CATEGORIES[index % CATEGORIES.length],
  latest: Math.round(((index * 37) % 900) + 10) / 100,
  change: Math.round(((index * 13) % 80) - 40) / 100,
  frequency: index % 3 ? "Monthly" : "Quarterly",
}));

export default { component: DataGrid } satisfies Meta<typeof DataGrid>;
export const Default = () => <DataGrid label="Indicators" columns={columns} rows={rows} />;
export const Grouped = () => (
  <DataGrid label="Indicators" columns={columns} rows={rows.slice(0, 40)} defaultView={{ groupBy: ["category"] }} />
);
export const SelectableWithDetails = () => (
  <DataGrid
    label="Indicators"
    columns={columns}
    rows={rows.slice(0, 40)}
    selectable
    bulkActions={(ids) => <Button variant="outline">Compare {ids.length}</Button>}
    renderDetail={(row) => <p>Source and notes for {String(row["name"])}</p>}
    defaultView={{ sort: [{ key: "latest", direction: "descending" }] }}
  />
);
export const Empty = () => <DataGrid label="Indicators" columns={columns} rows={[]} />;
