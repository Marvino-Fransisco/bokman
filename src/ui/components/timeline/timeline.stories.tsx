import type { Meta } from "@storybook/react-vite";
import { Timeline } from ".";

export default { component: Timeline } satisfies Meta<typeof Timeline>;
export const Default = () => (
  <Timeline
    events={[
      { id: "1", title: "Release", date: "2025-01-02" },
      { id: "2", title: "Revision", date: "2025-02-03" },
    ]}
  />
);
export const Empty = () => <Timeline events={[]} />;
