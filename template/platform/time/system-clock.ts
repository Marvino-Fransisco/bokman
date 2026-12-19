import type { Clock } from "@/shared-kernel/application/contracts/outbound/clock";

export function createSystemClock(): Clock {
  return { now: () => new Date() };
}
