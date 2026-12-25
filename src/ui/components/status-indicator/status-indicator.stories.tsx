import type { Meta } from "@storybook/react-vite";
import { StatusIndicator } from ".";

export default { component: StatusIndicator } satisfies Meta<typeof StatusIndicator>;
export const Default = () => (
  <div className="flex flex-col gap-2">
    <StatusIndicator tone="success">Updated</StatusIndicator>
    <StatusIndicator busy>Fetching</StatusIndicator>
    <StatusIndicator tone="warning">Delayed</StatusIndicator>
    <StatusIndicator tone="error">Unavailable</StatusIndicator>
    <StatusIndicator>Idle</StatusIndicator>
  </div>
);
