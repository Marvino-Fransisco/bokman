import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select, type SelectOption } from ".";

const markets: SelectOption[] = [
  { value: "stocks", label: "Stocks", description: "Shares of listed companies" },
  { value: "bonds", label: "Bonds", keywords: "fixed income" },
  { value: "gold", label: "Gold", disabled: true },
  { value: "currencies", label: "Currencies", keywords: "forex fx" },
  { value: "commodities", label: "Commodities" },
];

const countries = ["Indonesia", "Singapore", "Malaysia", "Thailand", "Vietnam", "Philippines", "Japan", "Germany"];

async function searchCountriesAsync(query: string, { signal }: { signal: AbortSignal }): Promise<SelectOption[]> {
  await new Promise((resolve) => setTimeout(resolve, 700));
  signal.throwIfAborted();

  return countries
    .filter((country) => country.toLowerCase().includes(query.toLowerCase()))
    .map((country) => ({ value: country.toLowerCase(), label: country }));
}

const meta = {
  component: Select,
  args: { "aria-label": "Market", placeholder: "Choose a market", options: markets },
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Selected: Story = { args: { defaultValue: "bonds" } };
export const Clearable: Story = { args: { defaultValue: "stocks", clearable: true } };
export const WithoutSearch: Story = { args: { searchable: false } };
export const Open: Story = { args: { defaultOpen: true } };
export const Error: Story = { args: { variant: "error" } };
export const Disabled: Story = { args: { disabled: true } };
export const Loading: Story = { args: { loading: true } };

export const ServerSearch: Story = {
  args: {
    "aria-label": "Country",
    placeholder: "Choose a country",
    options: [],
    onSearch: searchCountriesAsync,
    debounce: 300,
  },
};

export const ServerSearchFails: Story = {
  args: {
    options: [],
    defaultOpen: true,
    onSearch: async () => {
      throw new globalThis.Error("offline");
    },
  },
};
