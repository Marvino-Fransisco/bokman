import { setTimeout } from "node:timers/promises";
import type { FirewallWorkerModule } from "../public/firewall-worker-module";
import {
  VIOLATION_BATCH_SIZE,
  VIOLATION_RETRY_DELAY_MS,
  VIOLATION_WRITE_TIMEOUT_MS,
} from "./constants/violation-history";

export function createViolationHistoryWorker(firewall: FirewallWorkerModule) {
  return {
    async runAsync(signal: AbortSignal): Promise<void> {
      do {
        try {
          await firewall.waitForViolationsAsync(signal);

          let written = VIOLATION_BATCH_SIZE;

          while (written === VIOLATION_BATCH_SIZE) {
            written = await firewall.writeViolationsAsync(
              { batchSize: VIOLATION_BATCH_SIZE },
              AbortSignal.timeout(VIOLATION_WRITE_TIMEOUT_MS),
            );
          }
        } catch (error) {
          console.error("Writing firewall violations failed", error);
          await setTimeout(VIOLATION_RETRY_DELAY_MS, undefined, { signal }).catch(() => undefined);
        }
      } while (!signal.aborted);
    },
  };
}
