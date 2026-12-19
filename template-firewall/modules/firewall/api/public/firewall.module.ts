import type { createEnterGateHandler } from "../../application/common/commands/enter-gate.handler";
import type { createReleaseGateHandler } from "../../application/common/commands/release-gate.handler";
import type { createUnbanHandler } from "../../application/rate-limit-violations/commands/unban.handler";
import type { createWriteViolationsHandler } from "../../application/rate-limit-violations/commands/write-violations.handler";
import type { createListBansHandler } from "../../application/rate-limit-violations/queries/list-bans.handler";
import type { createWaitForViolationsHandler } from "../../application/rate-limit-violations/queries/wait-for-violations.handler";
import type { FirewallModule } from "./firewall-module";
import type { FirewallWorkerModule } from "./firewall-worker-module";

export function createFirewallModule(
  enterGate: ReturnType<typeof createEnterGateHandler>,
  releaseGate: ReturnType<typeof createReleaseGateHandler>,
  listBans: ReturnType<typeof createListBansHandler>,
  unban: ReturnType<typeof createUnbanHandler>,
  waitForViolations: ReturnType<typeof createWaitForViolationsHandler>,
  writeViolations: ReturnType<typeof createWriteViolationsHandler>,
): FirewallModule & FirewallWorkerModule {
  return {
    enterGateAsync: (request) => enterGate.handleAsync(request),
    releaseGateAsync: (request) => releaseGate.handleAsync(request),
    listBansAsync: (request, signal) => listBans.handleAsync(request, signal),
    unbanAsync: (request, signal) => unban.handleAsync(request, signal),
    waitForViolationsAsync: (signal) => waitForViolations.handleAsync(signal),
    writeViolationsAsync: (request, signal) => writeViolations.handleAsync(request, signal),
  };
}
