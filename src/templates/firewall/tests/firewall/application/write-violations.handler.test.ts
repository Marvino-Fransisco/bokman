import { describe, expect, test } from "bun:test";
import { createWriteViolationsHandler } from "@/modules/firewall/application/rate-limit-violations/commands/write-violations.handler";
import type { RateLimitViolationRepository } from "@/modules/firewall/domain/rate-limit-violations/rate-limit-violation-repository";
import type { RateLimitViolation } from "@/modules/firewall/domain/rate-limit-violations/rate-limit-violation.entity";
import { createMemoryViolationQueue } from "@/modules/firewall/infrastructure/in-memory/memory-violation-queue";

const now = new Date("2026-01-01T00:00:00Z");
const violation = { identifier: "ip:10.0.0.1", strike: 1, banSeconds: 60, banExpiresAt: now };
const unitOfWork = { runAsync: async <T>(work: () => Promise<T>) => work() };

function createRepository(stored: Map<string, RateLimitViolation>): RateLimitViolationRepository {
  const writeAsync = async (item: RateLimitViolation) => {
    stored.set(item.id, item);
  };

  return {
    getActiveAsync: async (identifier) =>
      [...stored.values()].filter((item) => item.identifier === identifier && item.isActive),
    addAsync: writeAsync,
    saveAsync: writeAsync,
  };
}

describe("write violations", () => {
  test("only the newest ban of a visitor stays active", async () => {
    const stored = new Map<string, RateLimitViolation>();
    const queue = createMemoryViolationQueue();

    const handler = createWriteViolationsHandler(queue, createRepository(stored), unitOfWork, {
      now: () => now,
    });

    queue.enqueue(violation);
    queue.enqueue({ ...violation, strike: 2 });
    expect(await handler.handleAsync({ batchSize: 10 })).toBe(2);

    expect([...stored.values()].map((item) => [item.violationCount, item.isActive])).toEqual([
      [1, false],
      [2, true],
    ]);

    expect(await handler.handleAsync({ batchSize: 10 })).toBe(0);
  });

  test("a ban is kept when the database is down", async () => {
    const queue = createMemoryViolationQueue();

    const broken = {
      runAsync: async () => {
        throw new Error("no database");
      },
    };

    const handler = createWriteViolationsHandler(queue, createRepository(new Map()), broken, {
      now: () => now,
    });

    queue.enqueue(violation);
    await expect(handler.handleAsync({ batchSize: 10 })).rejects.toThrow("no database");
    expect(queue.take(10)).toEqual([violation]);
  });
});
