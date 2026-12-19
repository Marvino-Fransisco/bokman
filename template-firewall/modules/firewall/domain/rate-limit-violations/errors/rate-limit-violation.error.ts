import { defineError } from "@/shared-kernel/domain/errors/error-definition";

export const RateLimitViolationError = {
  banNotFound: defineError(
    "NotFound",
    "Firewall.RateLimitViolation.BanNotFound",
    "No active ban was found for this identifier.",
  ),
};
