import { defineError } from "./error-definition";

export const SharedError = {
  externalIdRequired: defineError(
    "Validation",
    "Shared.ExternalIdRequired",
    "An external entity needs the id of its source.",
  ),
};
