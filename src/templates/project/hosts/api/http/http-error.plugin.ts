import { Elysia } from "elysia";
import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { apiResponses } from "@/shared-kernel/modules/http/api-responses";
import { ERROR_STATUS, INTERNAL_STATUS } from "./constants/error-status";
import { ApiError } from "@/shared-kernel/modules/http/errors/api.error";

export const httpErrorPlugin = new Elysia({ name: "http-error" }).onError(
  { as: "global" },
  ({ error, code, set }) => {
    if (error instanceof ErrorException) {
      set.status = ERROR_STATUS[error.definition.category];

      return apiResponses.failure({
        code: error.definition.code,
        message: error.definition.message,
      });
    }

    if (code === "VALIDATION" || code === "PARSE") {
      set.status = ERROR_STATUS.Validation;

      return apiResponses.failure({
        code: ApiError.badRequest.code,
        message: ApiError.badRequest.message,
      });
    }

    if (code === "NOT_FOUND") {
      set.status = ERROR_STATUS.NotFound;

      return apiResponses.failure({
        code: ApiError.notFound.code,
        message: ApiError.notFound.message,
      });
    }

    console.error("HTTP request failed", error);
    set.status = INTERNAL_STATUS;

    return apiResponses.failure({
      code: ApiError.internal.code,
      message: ApiError.internal.message,
    });
  },
);
