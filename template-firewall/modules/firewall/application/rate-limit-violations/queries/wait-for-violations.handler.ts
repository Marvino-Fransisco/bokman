import type { ViolationQueue } from "../../common/contracts/outbound/violation-queue";

export function createWaitForViolationsHandler(queue: ViolationQueue) {
  return {
    async handleAsync(signal?: AbortSignal): Promise<void> {
      await queue.waitAsync(signal);
    },
  };
}
