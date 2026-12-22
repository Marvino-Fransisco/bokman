import { Elysia, t } from "elysia";
import { type AccessPlugin, hasPermission } from "@/platform/http/access";
import { apiResponses } from "@/platform/http/api-responses";
import { FirewallPermissions } from "../../../application/rate-limit-violations/permissions/firewall.permissions";
import type { FirewallModule } from "../../public/firewall-module";

const pageQuery = t.Object({
  page: t.Optional(t.Integer({ minimum: 1 })),
  pageSize: t.Optional(t.Integer({ minimum: 1 })),
});

const identifierParams = t.Object({ identifier: t.String() });

export function createFirewallBansController(firewall: FirewallModule, access: AccessPlugin) {
  return new Elysia({ prefix: "/firewall/bans" })
    .use(access)
    .get(
      "",
      async ({ query, request }) =>
        apiResponses.of(await firewall.listBansAsync(query, request.signal)),
      {
        access: hasPermission(FirewallPermissions.manage),
        query: pageQuery,
      },
    )
    .delete(
      "/:identifier",
      async ({ params, request }) => {
        await firewall.unbanAsync({ identifier: params.identifier }, request.signal);

        return apiResponses.empty();
      },
      { access: hasPermission(FirewallPermissions.manage), params: identifierParams },
    );
}
