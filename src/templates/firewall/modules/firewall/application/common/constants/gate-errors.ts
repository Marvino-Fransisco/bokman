import type { ErrorDefinition } from "@/shared-kernel/domain/errors/error-definition";
import { FirewallError } from "../../../domain/shared/errors/firewall.error";
import type { GateDecision } from "../enumerations/gate-decision";

export const GATE_ERRORS: Readonly<Record<GateDecision, ErrorDefinition | null>> = {
  Allowed: null,
  RateLimited: FirewallError.rateLimited,
  ConcurrencyLimited: FirewallError.concurrencyLimited,
  Banned: FirewallError.banned,
  Unavailable: FirewallError.unavailable,
};
