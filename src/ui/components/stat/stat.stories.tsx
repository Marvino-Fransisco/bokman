import type { Meta } from "@storybook/react-vite";
import { Stat } from ".";
import { StatLabel } from "../stat-label";
import { StatValue } from "../stat-value";
import { StatDescription } from "../stat-description";
import { StatChange } from "../stat-change";

export default { component: Stat } satisfies Meta<typeof Stat>;
export const Default = () => (
  <Stat>
    <StatLabel>Inflation</StatLabel>
    <StatValue>2.9%</StatValue>
    <StatChange direction="down" tone="success">
      0.2 pp
    </StatChange>
    <StatDescription>Previous: 3.1%</StatDescription>
  </Stat>
);
