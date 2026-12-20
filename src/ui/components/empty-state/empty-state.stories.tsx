import type { Meta } from "@storybook/react-vite";
import { EmptyState } from ".";

export default { component: EmptyState } satisfies Meta<typeof EmptyState>;
export const Default = () => (
  <EmptyState title="No results" description="Try another filter." action={<a href="#reset">Reset</a>} />
);
