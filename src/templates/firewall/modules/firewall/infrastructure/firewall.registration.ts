import type { RedisConnection } from "@/platform/caching/redis/redis.connection";
import { createDrizzleUnitOfWork } from "@/platform/persistence/drizzle-unit-of-work";
import type { Database } from "@/platform/persistence/postgresql/postgres.connection";
import type { Clock } from "@/shared-kernel/application/contracts/outbound/clock";
import type { FirewallModule } from "../api/public/firewall-module";
import type { FirewallWorkerModule } from "../api/public/firewall-worker-module";
import { createFirewallModule } from "../api/public/firewall.module";
import { createEnterGateHandler } from "../application/common/commands/enter-gate.handler";
import { createReleaseGateHandler } from "../application/common/commands/release-gate.handler";
import { createUnbanHandler } from "../application/rate-limit-violations/commands/unban.handler";
import { createWriteViolationsHandler } from "../application/rate-limit-violations/commands/write-violations.handler";
import { createListBansHandler } from "../application/rate-limit-violations/queries/list-bans.handler";
import { createWaitForViolationsHandler } from "../application/rate-limit-violations/queries/wait-for-violations.handler";
import type { FirewallOptions } from "./redis/configurations/firewall.options";
import { createMemoryViolationQueue } from "./in-memory/memory-violation-queue";
import { createRateLimitViolationRepository } from "./postgresql/rate-limit-violations/repositories/rate-limit-violation-repository";
import { createRedisFirewallStore } from "./redis/redis-firewall-store";

export function composeFirewallModule(
  db: Database,
  redis: RedisConnection,
  clock: Clock,
  options: FirewallOptions,
): FirewallModule & FirewallWorkerModule {
  const store = createRedisFirewallStore(redis, clock);
  const queue = createMemoryViolationQueue();
  const violations = createRateLimitViolationRepository(db);
  const unitOfWork = createDrizzleUnitOfWork(db);

  return createFirewallModule(
    createEnterGateHandler(store, queue, options, clock),
    createReleaseGateHandler(store, options),
    createListBansHandler(store),
    createUnbanHandler(store, violations, unitOfWork, clock),
    createWaitForViolationsHandler(queue),
    createWriteViolationsHandler(queue, violations, unitOfWork, clock),
  );
}
