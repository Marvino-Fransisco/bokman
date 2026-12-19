import { Elysia } from "elysia";
import { type AccessChecker, allowAnonymous, createAccessPlugin } from "@/platform/http/access";
import { apiResponses } from "@/platform/http/api-responses";
import { httpErrorPlugin } from "@/platform/http/http-error.plugin";

export function createApi(prefix: string, checker: AccessChecker) {
  const access = createAccessPlugin(checker);
  return new Elysia({ prefix })
    .use(httpErrorPlugin)
    .use(access)
    .get("/health", () => apiResponses.of({ status: "ok" }), { access: allowAnonymous });
}
