import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import type { FailMode } from "../enumerations/fail-mode";
import { FirewallError } from "../errors/firewall.error";
import type { BanPolicy } from "./ban-policy";
import type { RateLimitPolicy } from "./rate-limit-policy";

export type FirewallSettings = {
  readonly isEnabled: boolean;
  readonly failMode: FailMode;
  readonly rateLimit: RateLimitPolicy;
  readonly ban: BanPolicy;
};

export function createFirewallSettings(
  settings: FirewallSettings,
  isProduction: boolean,
): FirewallSettings {
  if (!settings.isEnabled && isProduction) {
    throw new ErrorException(FirewallError.disabledInProduction);
  }

  return Object.freeze({ ...settings });
}

export function passesWhenStoreIsDown(settings: FirewallSettings): boolean {
  return settings.failMode === "Open";
}
