import { defineError } from "@/shared-kernel/domain/errors/error-definition";

export const ApiError = {
  unauthorized: defineError("Unauthenticated", "Api.Unauthorized", "Sign in to continue."),
  forbidden: defineError("Forbidden", "Api.Forbidden", "You may not do this."),
  badRequest: defineError("Validation", "Api.BadRequest", "The request is not valid."),
  notFound: defineError("NotFound", "Api.NotFound", "The resource was not found."),
  internal: defineError("Unavailable", "Api.Internal", "Something went wrong."),
};
