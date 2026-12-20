import type { Meta } from "@storybook/react-vite";
import { Banner } from ".";
import { Button } from "../button";

export default { component: Banner } satisfies Meta<typeof Banner>;
export const Default = () => (
  <Banner tone="warning" action={<Button>Refresh</Button>}>
    Data is stale
  </Banner>
);
export const ErrorNotice = () => <Banner tone="error">Connection lost</Banner>;
