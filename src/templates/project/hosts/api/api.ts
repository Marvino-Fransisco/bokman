import { type AnyElysia, Elysia } from "elysia";
import {
  type AccessChecker,
  type AccessPlugin,
  allowAnonymous,
  createAccessPlugin,
} from "@/shared-kernel/modules/http/access";
import { apiResponses } from "@/shared-kernel/modules/http/api-responses";
import { httpErrorPlugin } from "./http/http-error.plugin";

export function createApi(
  prefix: string,
  checker: AccessChecker,
  register: (access: AccessPlugin) => AnyElysia = () => new Elysia(),
) {
  const access = createAccessPlugin(checker);

  return new Elysia({ prefix })
    .use(httpErrorPlugin)
    .use(access)
    .get("/health", () => apiResponses.of({ status: "ok" }), { access: allowAnonymous })
    .use(register(access));
}
