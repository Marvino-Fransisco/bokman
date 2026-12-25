import type { Meta } from "@storybook/react-vite";
import { RelativeTime } from ".";

const NOW = "2026-06-01T12:00:00Z";

export default { component: RelativeTime } satisfies Meta<typeof RelativeTime>;
export const Default = () => (
  <dl className="grid grid-cols-2 gap-2 text-sm">
    <dt>Last fetched</dt>
    <dd>
      <RelativeTime date="2026-06-01T11:58:00Z" now={NOW} />
    </dd>
    <dt>Released</dt>
    <dd>
      <RelativeTime date="2026-05-12T12:30:00Z" now={NOW} />
    </dd>
    <dt>Next refresh</dt>
    <dd>
      <RelativeTime date="2026-06-01T12:12:00Z" now={NOW} />
    </dd>
  </dl>
);
export const Live = () => <RelativeTime date={Date.now() - 90_000} />;
