import { defineError } from "@/shared-kernel/domain/errors/error-definition";

export const KeyValueError = {
  unreachable: defineError(
    "Unavailable",
    "KeyValue.Unreachable",
    "Redis did not answer at start; check REDIS_URL.",
  ),
};
