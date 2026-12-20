import { describe, expect, spyOn, test } from "bun:test";
import { createEnterGateHandler } from "@/modules/firewall/application/common/commands/enter-gate.handler";
import type { FirewallStore } from "@/modules/firewall/application/common/contracts/outbound/firewall-store";
import type { GateCheckModel } from "@/modules/firewall/application/common/dtos/params/gate-check.model";
import { createMemoryViolationQueue } from "@/modules/firewall/infrastructure/in-memory/memory-violation-queue";
import { readFirewallOptions } from "@/modules/firewall/infrastructure/redis/configurations/firewall.options";

const now = new Date("2026-01-01T00:00:00Z");
const request = { userId: null, address: "10.0.0.1", requestId: "1", isRateLimited: true };

const banned: GateCheckModel = {
  decision: "Banned",
  retryAfterMs: 60_000,
  banExpiresAt: new Date("2026-01-01T00:01:00Z"),
  strike: 1,
  newBanSeconds: 60,
  isTracked: false,
};

function createHandler(
  enterAsync: FirewallStore["enterAsync"],
  environment: Record<string, string> = {},
) {
  const queue = createMemoryViolationQueue();

  const store: FirewallStore = {
    enterAsync,
    releaseAsync: async () => undefined,
    listBansAsync: async () => ({ items: [], total: 0 }),
    unbanAsync: async () => false,
  };

  const handler = createEnterGateHandler(store, queue, readFirewallOptions(environment), {
    now: () => now,
  });

  return { handler, queue };
}

const failAsync = async () => {
  throw new Error("no connection");
};

describe("enter gate", () => {
  test("a new ban is refused and remembered for the history", async () => {
    const { handler, queue } = createHandler(async () => banned);

    expect(await handler.handleAsync(request)).toMatchObject({
      decision: "Banned",
      error: { code: "Firewall.Banned" },
      strike: 1,
    });

    expect(queue.take(10)).toEqual([
      { identifier: "ip:10.0.0.1", strike: 1, banSeconds: 60, banExpiresAt: banned.banExpiresAt! },
    ]);
  });

  test("a ban that already ran is not remembered again", async () => {
    const { handler, queue } = createHandler(async () => ({ ...banned, newBanSeconds: null }));

    await handler.handleAsync(request);
    expect(queue.take(10)).toEqual([]);
  });

  test("an unreachable store refuses requests, or lets them pass when the project chose so", async () => {
    const logs = [spyOn(console, "error"), spyOn(console, "warn")].map((log) =>
      log.mockImplementation(() => undefined),
    );

    const refused = await createHandler(failAsync).handler.handleAsync(request);

    expect(refused).toMatchObject({ decision: "Unavailable", retryAfterMs: 5000 });

    const open = createHandler(failAsync, { FIREWALL_FAIL_MODE: "Open" }).handler;

    expect((await open.handleAsync(request)).decision).toBe("Allowed");
    logs.forEach((log) => log.mockRestore());
  });

  test("a firewall that is turned off never asks the store", async () => {
    const { handler } = createHandler(failAsync, { FIREWALL_ENABLED: "false" });

    expect(await handler.handleAsync(request)).toMatchObject({
      decision: "Allowed",
      isTracked: false,
    });
  });
});
