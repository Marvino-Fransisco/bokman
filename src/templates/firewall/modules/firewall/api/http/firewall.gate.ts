import type { RequestGate } from "@/shared-kernel/modules/http/request-gate";
import type { FirewallModule } from "../public/firewall-module";

export function createFirewallGate(firewall: FirewallModule): RequestGate {
  return {
    async enterAsync(request, signal) {
      const { error, retryAfterMs, banExpiresAt, strike, isTracked } =
        await firewall.enterGateAsync(request, signal);

      const details = {
        ...(banExpiresAt === null ? {} : { banExpiresAt: banExpiresAt.toISOString() }),
        ...(strike === null ? {} : { strike }),
      };

      return {
        rejection: error,
        retryAfterMs,
        details: Object.keys(details).length > 0 ? details : null,
        isTracked,
      };
    },
    releaseAsync: (request, signal) => firewall.releaseGateAsync(request, signal),
  };
}
