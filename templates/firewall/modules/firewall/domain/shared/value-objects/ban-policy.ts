import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { DEFAULT_BAN_DURATIONS_SECONDS } from "../constants/firewall";
import { FirewallError } from "../errors/firewall.error";

export type BanPolicy = {
  readonly requestsPerMinute: number;
  readonly durationsSeconds: readonly number[];
  readonly strikeResetSeconds: number;
};

export function createBanPolicy(
  requestsPerMinute: number,
  durationsSeconds: readonly number[],
  strikeResetSeconds: number,
): BanPolicy {
  const steps = durationsSeconds.length > 0 ? durationsSeconds : DEFAULT_BAN_DURATIONS_SECONDS;

  if (
    [requestsPerMinute, strikeResetSeconds, ...steps].some(
      (value) => !Number.isInteger(value) || value < 1,
    )
  ) {
    throw new ErrorException(FirewallError.invalidSettings);
  }

  return Object.freeze({ requestsPerMinute, durationsSeconds: [...steps], strikeResetSeconds });
}
