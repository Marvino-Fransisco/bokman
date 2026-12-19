import type { GateCheckModel } from "../../../application/common/dtos/params/gate-check.model";

export const BANNED_NOW = "banned-now";
export const EMPTY_CHECK: Omit<GateCheckModel, "decision"> = {
  retryAfterMs: null,
  banExpiresAt: null,
  strike: null,
  newBanSeconds: null,
  isTracked: false,
};
