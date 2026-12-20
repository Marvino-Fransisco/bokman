import { typeOfIdentifier } from "../../../domain/shared/value-objects/client-identifier";
import type { BanPageModel } from "../../common/dtos/params/ban-page.model";
import type { ListBansResponse } from "../dtos/response/list-bans.response";

export function toListBansResponse(
  bans: BanPageModel,
  page: number,
  pageSize: number,
): ListBansResponse {
  return {
    items: bans.items.map((ban) => ({ ...ban, kind: typeOfIdentifier(ban.identifier) })),
    total: bans.total,
    page,
    pageSize,
  };
}
