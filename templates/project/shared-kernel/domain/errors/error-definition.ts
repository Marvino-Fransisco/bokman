import type { ErrorCategory } from "../enumerations/error-category";

export type ErrorDefinition = {
  readonly category: ErrorCategory;
  readonly code: string;
  readonly message: string;
};

export function defineError(
  category: ErrorCategory,
  code: string,
  message: string,
): ErrorDefinition {
  return Object.freeze({ category, code, message });
}
