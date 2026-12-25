import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { setTimeout } from "node:timers/promises";
import type { FirewallStore } from "@/modules/firewall/application/common/contracts/outbound/firewall-store";
import { createRedisFirewallStore } from "@/modules/firewall/infrastructure/redis/redis-firewall-store";
import {
  createRedisConnectionAsync,
  type RedisConnection,
} from "@/modules/key-value/api/public/redis-connection";
import { createSystemClock } from "@/shared-kernel/modules/time/system-clock";

const url = process.env["TEST_REDIS_URL"];

const limits = {
  isRateLimited: true,
  tokenLimit: 100,
  tokensPerSecond: 1,
  concurrencyLimit: 100,
  inFlightLifetimeMs: 5000,
  banRequestsPerMinute: 1000,
  strikeResetSeconds: 60,
  banDurationsSeconds: [1, 2],
};

describe.skipIf(!url)("redis firewall store", () => {
  let redis: RedisConnection;
  let store: FirewallStore;
  const newVisitor = () => `ip:${crypto.randomUUID()}`;

  const enterAsync = (identifier: string, changes: Partial<typeof limits> = {}) =>
    store.enterAsync({ identifier, requestId: crypto.randomUUID(), ...limits, ...changes });

  beforeAll(async () => {
    redis = await createRedisConnectionAsync({
      url: url!,
      keyPrefix: `test-${crypto.randomUUID()}`,
    });

    store = createRedisFirewallStore(redis, createSystemClock());
  });

  afterAll(() => redis.closeAsync());

  test("limits a burst and says when to come back", async () => {
    const visitor = newVisitor();
    const decisions = [];

    for (let index = 0; index < 4; index += 1) {
      decisions.push(await enterAsync(visitor, { tokenLimit: 3 }));
    }

    expect(decisions.map((item) => item.decision)).toEqual([
      "Allowed",
      "Allowed",
      "Allowed",
      "RateLimited",
    ]);

    expect(decisions[3]!.retryAfterMs).toBeWithin(1, 1001);
  });

  test("counts the requests that still run", async () => {
    const identifier = newVisitor();
    const gate = { identifier, requestId: "first", ...limits, concurrencyLimit: 1 };

    expect((await store.enterAsync(gate)).isTracked).toBe(true);

    expect((await store.enterAsync({ ...gate, requestId: "second" })).decision).toBe(
      "ConcurrencyLimited",
    );

    await store.releaseAsync({ identifier, requestId: "first" });
    expect((await store.enterAsync({ ...gate, requestId: "third" })).decision).toBe("Allowed");
  });

  test("an endpoint without a rate limit still counts for a ban", async () => {
    const visitor = newVisitor();
    const changes = { isRateLimited: false, tokenLimit: 1, banRequestsPerMinute: 3 };
    const checks = [await enterAsync(visitor, changes), await enterAsync(visitor, changes)];

    expect(checks.map((item) => [item.decision, item.isTracked])).toEqual([
      ["Allowed", false],
      ["Allowed", false],
    ]);

    expect((await enterAsync(visitor, changes)).decision).toBe("Banned");
  });

  test("bans get longer, can be listed and can be lifted", async () => {
    const visitor = newVisitor();
    const banAsync = () => enterAsync(visitor, { banRequestsPerMinute: 1 });

    expect(await banAsync()).toMatchObject({ decision: "Banned", strike: 1, newBanSeconds: 1 });
    expect(await banAsync()).toMatchObject({ decision: "Banned", strike: 1, newBanSeconds: null });
    await setTimeout(1100);
    expect(await banAsync()).toMatchObject({ strike: 2, newBanSeconds: 2 });

    const bans = await store.listBansAsync({ offset: 0, limit: 100 });

    expect(bans.items.find((item) => item.identifier === visitor)).toMatchObject({ strike: 2 });
    expect(await store.unbanAsync(visitor)).toBe(true);
    expect(await store.unbanAsync(visitor)).toBe(false);
    expect((await enterAsync(visitor)).decision).toBe("Allowed");
  });
});
