import type { ViolationQueue } from "../../application/common/contracts/outbound/violation-queue";
import type { ViolationModel } from "../../application/common/dtos/params/violation.model";
import { ABORT_EVENT, VIOLATION_QUEUE_CAPACITY } from "./constants/violation-queue";

export function createMemoryViolationQueue(): ViolationQueue {
  const items: ViolationModel[] = [];
  let filled = Promise.withResolvers<unknown>();

  return {
    enqueue(violation) {
      if (items.length >= VIOLATION_QUEUE_CAPACITY) {
        items.shift();
      }

      items.push(violation);
      filled.resolve(undefined);
    },

    async waitAsync(signal) {
      if (items.length > 0 || signal?.aborted) {
        return;
      }

      const { promise, resolve } = filled;

      signal?.addEventListener(ABORT_EVENT, resolve, { once: true });
      await promise;
      signal?.removeEventListener(ABORT_EVENT, resolve);
    },

    take(maxCount) {
      const taken = items.splice(0, maxCount);

      if (items.length === 0) {
        filled = Promise.withResolvers<unknown>();
      }

      return taken;
    },
  };
}
