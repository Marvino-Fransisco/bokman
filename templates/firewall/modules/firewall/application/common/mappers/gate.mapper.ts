import type { ClientIdentifier } from "../../../domain/shared/value-objects/client-identifier";
import type { FirewallSettings } from "../../../domain/shared/value-objects/firewall-settings";
import { GATE_ERRORS } from "../constants/gate-errors";
import type { EnterGateCriteria } from "../dtos/params/enter-gate.criteria";
import type { GateCheckModel } from "../dtos/params/gate-check.model";
import type { ViolationModel } from "../dtos/params/violation.model";
import type { EnterGateRequest } from "../dtos/request/enter-gate.request";
import type { EnterGateResponse } from "../dtos/response/enter-gate.response";

export function toEnterGateCriteria(
  request: EnterGateRequest,
  client: ClientIdentifier,
  settings: FirewallSettings,
): EnterGateCriteria {
  return {
    identifier: client.value,
    requestId: request.requestId,
    isRateLimited: request.isRateLimited,
    tokenLimit: settings.rateLimit.tokenLimit,
    tokensPerSecond: settings.rateLimit.tokensPerSecond,
    concurrencyLimit: settings.rateLimit.concurrencyLimit,
    inFlightLifetimeMs: settings.rateLimit.inFlightLifetimeMs,
    banRequestsPerMinute: settings.ban.requestsPerMinute,
    strikeResetSeconds: settings.ban.strikeResetSeconds,
    banDurationsSeconds: settings.ban.durationsSeconds,
  };
}

export function toViolationModel(
  client: ClientIdentifier,
  check: GateCheckModel,
): ViolationModel | null {
  if (check.newBanSeconds === null || check.banExpiresAt === null) {
    return null;
  }

  return {
    identifier: client.value,
    strike: check.strike ?? 1,
    banSeconds: check.newBanSeconds,
    banExpiresAt: check.banExpiresAt,
  };
}

export function toEnterGateResponse(
  check: Partial<GateCheckModel> & Pick<GateCheckModel, "decision">,
): EnterGateResponse {
  return {
    decision: check.decision,
    error: GATE_ERRORS[check.decision],
    retryAfterMs: check.retryAfterMs ?? null,
    banExpiresAt: check.banExpiresAt ?? null,
    strike: check.strike ?? null,
    isTracked: check.isTracked ?? false,
  };
}
