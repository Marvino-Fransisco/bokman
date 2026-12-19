export const ERROR_CATEGORIES = [
  "Validation",
  "Unauthenticated",
  "Forbidden",
  "NotFound",
  "Conflict",
  "BusinessRule",
  "TooManyRequests",
  "Unavailable",
] as const;

export type ErrorCategory = (typeof ERROR_CATEGORIES)[number];
