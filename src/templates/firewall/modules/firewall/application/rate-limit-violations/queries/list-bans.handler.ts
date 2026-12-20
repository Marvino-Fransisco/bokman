import type { FirewallStore } from "../../common/contracts/outbound/firewall-store";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../constants/page-size";
import type { ListBansRequest } from "../dtos/request/list-bans.request";
import type { ListBansResponse } from "../dtos/response/list-bans.response";
import { toListBansResponse } from "../mappers/ban.mapper";

export function createListBansHandler(store: FirewallStore) {
  return {
    async handleAsync(request: ListBansRequest, signal?: AbortSignal): Promise<ListBansResponse> {
      const page = Math.max(request.page ?? 1, 1);
      const pageSize = Math.min(Math.max(request.pageSize ?? DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE);

      const bans = await store.listBansAsync(
        { offset: (page - 1) * pageSize, limit: pageSize },
        signal,
      );

      return toListBansResponse(bans, page, pageSize);
    },
  };
}
