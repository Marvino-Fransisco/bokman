import type { Meta } from "@storybook/react-vite";
import { EmptyState } from ".";

export default { component: EmptyState } satisfies Meta<typeof EmptyState>;
export const Default = () => (
  <EmptyState
    title="No results"
    description="Try another filter."
    action={
      <a className="ui-target inline-flex items-center" href="#reset">
        Reset
      </a>
    }
  />
);
