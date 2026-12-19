import type { ErrorCategory } from "@/shared-kernel/domain/enumerations/error-category";

export const INTERNAL_STATUS = 500;

export const ERROR_STATUS: Readonly<Record<ErrorCategory, number>> = {
  Validation: 400,
  Unauthenticated: 401,
  Forbidden: 403,
  NotFound: 404,
  Conflict: 409,
  BusinessRule: 422,
  TooManyRequests: 429,
  Unavailable: 503,
};
