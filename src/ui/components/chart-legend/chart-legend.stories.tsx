import type { Meta } from "@storybook/react-vite";
import { ChartLegend } from ".";

export default { component: ChartLegend } satisfies Meta<typeof ChartLegend>;
export const Default = () => <ChartLegend series={["Prices", "Forecast", "Actual"]} />;
