import { isIP } from "node:net";
import { Elysia } from "elysia";
import { apiResponses } from "@/shared-kernel/modules/http/api-responses";
import type { RequestGateOptions } from "./configurations/request-gate.options";
import { ERROR_STATUS } from "./constants/error-status";
import { ADDRESS_SEPARATOR, MS_PER_SECOND } from "./constants/request-gate";
import type { GateRequest, RequestGate } from "@/shared-kernel/modules/http/request-gate";

export type UserResolver = (request: Request) => Promise<string | null>;

function forwardedAddress(request: Request, header: string | null): string | null {
  const value = header === null ? null : request.headers.get(header);
  const nearest = value?.split(ADDRESS_SEPARATOR).at(-1)?.trim() ?? "";

  return isIP(nearest) === 0 ? null : nearest;
}

export function createRequestGatePlugin(
  gate: RequestGate,
  options: RequestGateOptions,
  resolveUserAsync: UserResolver = async () => null,
) {
  const entered = new WeakMap<Request, GateRequest>();

  return new Elysia({ name: "request-gate" })
    .onRequest(async ({ request, server, set }) => {
      const path = new URL(request.url).pathname;

      if (options.openPaths.includes(path)) {
        return undefined;
      }

      const visitor: GateRequest = {
        userId: await resolveUserAsync(request),
        address:
          forwardedAddress(request, options.addressHeader) ??
          server?.requestIP(request)?.address ??
          null,
        requestId: crypto.randomUUID(),
        isRateLimited: !options.unlimitedPaths.includes(path),
      };

      const result = await gate.enterAsync(visitor, request.signal);

      if (result.isTracked) {
        entered.set(request, visitor);
      }

      if (result.rejection === null) {
        return undefined;
      }

      set.status = ERROR_STATUS[result.rejection.category];

      if (result.retryAfterMs !== null) {
        set.headers["retry-after"] = String(
          Math.max(1, Math.ceil(result.retryAfterMs / MS_PER_SECOND)),
        );
      }

      const failure = {
        code: result.rejection.code,
        message: result.rejection.message,
        ...(result.details === null ? {} : { details: result.details }),
      };

      return apiResponses.failure(failure);
    })
    .onAfterResponse({ as: "global" }, async ({ request }) => {
      const visitor = entered.get(request);

      if (visitor) {
        entered.delete(request);
        await gate.releaseAsync(visitor);
      }
    });
}
