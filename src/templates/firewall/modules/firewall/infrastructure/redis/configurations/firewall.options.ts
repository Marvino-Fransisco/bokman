import { z } from "zod";
import { FAIL_MODES } from "../../../domain/shared/enumerations/fail-mode";
import { createBanPolicy } from "../../../domain/shared/value-objects/ban-policy";
import {
  createFirewallSettings,
  type FirewallSettings,
} from "../../../domain/shared/value-objects/firewall-settings";
import { createRateLimitPolicy } from "../../../domain/shared/value-objects/rate-limit-policy";
import {
  DEFAULT_BAN_REQUESTS_PER_MINUTE,
  DEFAULT_CONCURRENCY_LIMIT,
  DEFAULT_IN_FLIGHT_SECONDS,
  DEFAULT_STORE_TIMEOUT_MS,
  DEFAULT_STRIKE_RESET_DAYS,
  DEFAULT_TOKEN_LIMIT,
  DEFAULT_TOKENS_PER_SECOND,
  MS_PER_SECOND,
  SECONDS_PER_DAY,
} from "../constants/firewall-defaults";

const whole = z.coerce.number().int();

const schema = z.object({
  NODE_ENV: z.string().optional(),
  FIREWALL_ENABLED: z.stringbool().default(true),
  FIREWALL_FAIL_MODE: z.enum(FAIL_MODES).default("Closed"),
  FIREWALL_TOKEN_LIMIT: whole.default(DEFAULT_TOKEN_LIMIT),
  FIREWALL_TOKENS_PER_SECOND: whole.default(DEFAULT_TOKENS_PER_SECOND),
  FIREWALL_CONCURRENCY_LIMIT: whole.default(DEFAULT_CONCURRENCY_LIMIT),
  FIREWALL_STORE_TIMEOUT_MS: whole.default(DEFAULT_STORE_TIMEOUT_MS),
  FIREWALL_IN_FLIGHT_SECONDS: whole.default(DEFAULT_IN_FLIGHT_SECONDS),
  FIREWALL_BAN_REQUESTS_PER_MINUTE: whole.default(DEFAULT_BAN_REQUESTS_PER_MINUTE),
  FIREWALL_BAN_DURATIONS_SECONDS: z
    .string()
    .regex(/^\d+(,\d+)*$/)
    .optional(),
  FIREWALL_STRIKE_RESET_DAYS: whole.default(DEFAULT_STRIKE_RESET_DAYS),
});

export type FirewallOptions = FirewallSettings;

export function readFirewallOptions(
  environment: Readonly<Record<string, string | undefined>>,
): FirewallOptions {
  const values = schema.parse(environment);

  return createFirewallSettings(
    {
      isEnabled: values.FIREWALL_ENABLED,
      failMode: values.FIREWALL_FAIL_MODE,
      rateLimit: createRateLimitPolicy({
        tokenLimit: values.FIREWALL_TOKEN_LIMIT,
        tokensPerSecond: values.FIREWALL_TOKENS_PER_SECOND,
        concurrencyLimit: values.FIREWALL_CONCURRENCY_LIMIT,
        storeTimeoutMs: values.FIREWALL_STORE_TIMEOUT_MS,
        inFlightLifetimeMs: values.FIREWALL_IN_FLIGHT_SECONDS * MS_PER_SECOND,
      }),
      ban: createBanPolicy(
        values.FIREWALL_BAN_REQUESTS_PER_MINUTE,
        values.FIREWALL_BAN_DURATIONS_SECONDS?.split(",").map(Number) ?? [],
        values.FIREWALL_STRIKE_RESET_DAYS * SECONDS_PER_DAY,
      ),
    },
    values.NODE_ENV === "production",
  );
}
