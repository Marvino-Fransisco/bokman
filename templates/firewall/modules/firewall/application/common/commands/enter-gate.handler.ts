import type { Clock } from "@/shared-kernel/application/contracts/outbound/clock";
import { createClientIdentifier } from "../../../domain/shared/value-objects/client-identifier";
import {
  type FirewallSettings,
  passesWhenStoreIsDown,
} from "../../../domain/shared/value-objects/firewall-settings";
import { FAIL_OPEN_WARNING_MS, UNAVAILABLE_RETRY_MS } from "../constants/gate";
import type { FirewallStore } from "../contracts/outbound/firewall-store";
import type { ViolationQueue } from "../contracts/outbound/violation-queue";
import type { EnterGateRequest } from "../dtos/request/enter-gate.request";
import type { EnterGateResponse } from "../dtos/response/enter-gate.response";
import { toEnterGateCriteria, toEnterGateResponse, toViolationModel } from "../mappers/gate.mapper";

export function createEnterGateHandler(
  store: FirewallStore,
  queue: ViolationQueue,
  settings: FirewallSettings,
  clock: Clock,
) {
  const allowed = toEnterGateResponse({ decision: "Allowed" });
  let lastWarning = 0;

  return {
    async handleAsync(request: EnterGateRequest): Promise<EnterGateResponse> {
      if (!settings.isEnabled) {
        return allowed;
      }

      const client = createClientIdentifier(request.userId, request.address);

      try {
        const check = await store.enterAsync(
          toEnterGateCriteria(request, client, settings),
          AbortSignal.timeout(settings.rateLimit.storeTimeoutMs),
        );

        const violation = toViolationModel(client, check);

        if (violation) {
          queue.enqueue(violation);
        }

        return toEnterGateResponse(check);
      } catch (error) {
        if (!passesWhenStoreIsDown(settings)) {
          console.error("The firewall store is unreachable; requests are refused", error);

          return toEnterGateResponse({
            decision: "Unavailable",
            retryAfterMs: UNAVAILABLE_RETRY_MS,
          });
        }

        const now = clock.now().getTime();

        if (now - lastWarning >= FAIL_OPEN_WARNING_MS) {
          lastWarning = now;
          console.warn("The firewall store is unreachable; requests pass without limits", error);
        }

        return allowed;
      }
    },
  };
}
