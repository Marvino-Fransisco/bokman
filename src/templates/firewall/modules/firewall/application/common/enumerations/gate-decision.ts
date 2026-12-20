export const GATE_DECISIONS = [
  "Allowed",
  "RateLimited",
  "ConcurrencyLimited",
  "Banned",
  "Unavailable",
] as const;

export type GateDecision = (typeof GATE_DECISIONS)[number];
