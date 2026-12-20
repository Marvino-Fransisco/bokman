import type { GateDecision } from "../../enumerations/gate-decision";

export type GateCheckModel = {
  readonly decision: GateDecision;
  readonly retryAfterMs: number | null;
  readonly banExpiresAt: Date | null;
  readonly strike: number | null;
  readonly newBanSeconds: number | null;
  readonly isTracked: boolean;
};
