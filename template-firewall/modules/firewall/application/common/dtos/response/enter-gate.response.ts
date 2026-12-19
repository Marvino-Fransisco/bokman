import type { ErrorDefinition } from "@/shared-kernel/domain/errors/error-definition";
import type { GateDecision } from "../../enumerations/gate-decision";

export type EnterGateResponse = {
  readonly decision: GateDecision;
  readonly error: ErrorDefinition | null;
  readonly retryAfterMs: number | null;
  readonly banExpiresAt: Date | null;
  readonly strike: number | null;
  readonly isTracked: boolean;
};
