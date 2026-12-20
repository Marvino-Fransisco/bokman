import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { FirewallError } from "../errors/firewall.error";

export type RateLimitPolicy = {
  readonly tokenLimit: number;
  readonly tokensPerSecond: number;
  readonly concurrencyLimit: number;
  readonly storeTimeoutMs: number;
  readonly inFlightLifetimeMs: number;
};

export function createRateLimitPolicy(policy: RateLimitPolicy): RateLimitPolicy {
  if (Object.values(policy).some((value) => !Number.isInteger(value) || value < 1)) {
    throw new ErrorException(FirewallError.invalidSettings);
  }

  return Object.freeze({ ...policy });
}
