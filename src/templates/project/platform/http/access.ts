import { Elysia } from "elysia";
import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { ApiError } from "./errors/api.error";

export type AccessPolicy = {
  readonly isPublic: boolean;
  readonly permission: string | null;
};

export interface AccessChecker {
  isAuthenticatedAsync(request: Request): Promise<boolean>;
  hasPermissionAsync(request: Request, permission: string): Promise<boolean>;
  getCallerIdAsync(request: Request): Promise<string | null>;
}

export const allowAnonymous: AccessPolicy = { isPublic: true, permission: null };
export const authenticated: AccessPolicy = { isPublic: false, permission: null };
export const hasPermission = (permission: string): AccessPolicy => ({
  isPublic: false,
  permission,
});

async function enforceAsync(
  checker: AccessChecker,
  policy: AccessPolicy,
  request: Request,
): Promise<void> {
  if (policy.isPublic) {
    return;
  }

  if (!(await checker.isAuthenticatedAsync(request))) {
    throw new ErrorException(ApiError.unauthorized);
  }

  if (
    policy.permission !== null &&
    !(await checker.hasPermissionAsync(request, policy.permission))
  ) {
    throw new ErrorException(ApiError.forbidden);
  }
}

export function createAccessPlugin(checker: AccessChecker) {
  return new Elysia({ name: "access" })
    .decorate({
      getCallerIdAsync: async (request: Request): Promise<string> => {
        const callerId = await checker.getCallerIdAsync(request);

        if (callerId === null) {
          throw new ErrorException(ApiError.unauthorized);
        }

        return callerId;
      },
    })
    .macro({
      access: (policy: AccessPolicy) => ({
        beforeHandle: ({ request }: { request: Request }) => enforceAsync(checker, policy, request),
      }),
      raw: (dictatedBy: string) => ({ detail: { description: dictatedBy } }),
    });
}

export type AccessPlugin = ReturnType<typeof createAccessPlugin>;
