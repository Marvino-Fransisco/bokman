import { createClientIdentifier } from "../../../domain/shared/value-objects/client-identifier";
import type { FirewallSettings } from "../../../domain/shared/value-objects/firewall-settings";
import type { FirewallStore } from "../contracts/outbound/firewall-store";
import type { ReleaseGateRequest } from "../dtos/request/release-gate.request";

export function createReleaseGateHandler(store: FirewallStore, settings: FirewallSettings) {
  return {
    async handleAsync(request: ReleaseGateRequest): Promise<void> {
      if (!settings.isEnabled) {
        return;
      }

      const identifier = createClientIdentifier(request.userId, request.address).value;

      try {
        await store.releaseAsync(
          { identifier, requestId: request.requestId },
          AbortSignal.timeout(settings.rateLimit.storeTimeoutMs),
        );
      } catch (error) {
        console.warn("A firewall slot was not released; it expires on its own", error);
      }
    },
  };
}
