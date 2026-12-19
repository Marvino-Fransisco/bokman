import type { RateLimitViolation } from "./rate-limit-violation.entity";

export interface RateLimitViolationRepository {
  getActiveAsync(identifier: string, signal?: AbortSignal): Promise<readonly RateLimitViolation[]>;
  addAsync(violation: RateLimitViolation, signal?: AbortSignal): Promise<void>;
  saveAsync(violation: RateLimitViolation, signal?: AbortSignal): Promise<void>;
}
