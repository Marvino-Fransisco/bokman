import { defineError } from "@/shared-kernel/domain/errors/error-definition";

export const FirewallError = {
  rateLimited: defineError(
    "TooManyRequests",
    "Firewall.RateLimited",
    "Too many requests. Try again later.",
  ),
  concurrencyLimited: defineError(
    "TooManyRequests",
    "Firewall.ConcurrencyLimited",
    "Too many requests at the same time. Try again when one has finished.",
  ),
  banned: defineError(
    "TooManyRequests",
    "Firewall.Banned",
    "Too many requests; access is blocked for a while.",
  ),
  unavailable: defineError(
    "Unavailable",
    "Firewall.Unavailable",
    "Request protection is unavailable. Try again later.",
  ),
  invalidSettings: defineError(
    "BusinessRule",
    "Firewall.InvalidSettings",
    "The limits, durations and lifetimes of the firewall must be positive.",
  ),
  disabledInProduction: defineError(
    "BusinessRule",
    "Firewall.DisabledInProduction",
    "The firewall cannot be turned off in production.",
  ),
  invalidIdentifier: defineError(
    "Validation",
    "Firewall.InvalidIdentifier",
    "The identifier is empty or too long.",
  ),
};
