import type { FirewallWorkerModule } from "@/modules/firewall/api/public/firewall-worker-module";
import { createViolationHistoryWorker } from "@/modules/firewall/api/workers/violation-history.worker";

const STOP_SIGNALS = ["SIGINT", "SIGTERM"] as const;

export function startViolationHistory(
  firewall: FirewallWorkerModule,
  stopServerAsync: () => Promise<void>,
  closeConnectionsAsync: () => Promise<void>,
): void {
  const stopping = new AbortController();
  const history = createViolationHistoryWorker(firewall).runAsync(stopping.signal);

  const stopAsync = async () => {
    await stopServerAsync();
    stopping.abort();
    await history;
    await closeConnectionsAsync();
  };

  STOP_SIGNALS.forEach((signal) =>
    process.once(signal, () => {
      stopAsync().catch((error: unknown) => {
        console.error("The API did not stop cleanly", error);
        process.exitCode = 1;
      });
    }),
  );
}
