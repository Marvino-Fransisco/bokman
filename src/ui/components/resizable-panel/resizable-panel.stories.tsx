import type { Meta } from "@storybook/react-vite";
import { ResizablePanel } from ".";

export default { component: ResizablePanel } satisfies Meta<typeof ResizablePanel>;
export const Default = () => (
  <ResizablePanel label="Pane width" first={<div className="h-48">Navigation</div>} second="Content" />
);
