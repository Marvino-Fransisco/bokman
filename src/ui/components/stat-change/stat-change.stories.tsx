import type { Meta } from "@storybook/react-vite";
import { StatChange } from ".";
import { Stat } from "../stat";

export default { component: StatChange } satisfies Meta<typeof StatChange>;
export const Default = () => (
  <Stat>
    <StatChange direction="up" tone="success">
      2%
    </StatChange>
    <StatChange direction="down" tone="error">
      1%
    </StatChange>
    <StatChange direction="flat">0%</StatChange>
  </Stat>
);
