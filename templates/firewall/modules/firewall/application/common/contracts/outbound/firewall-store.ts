import type { BanPageModel } from "../../dtos/params/ban-page.model";
import type { EnterGateCriteria } from "../../dtos/params/enter-gate.criteria";
import type { GateCheckModel } from "../../dtos/params/gate-check.model";
import type { ListBansCriteria } from "../../dtos/params/list-bans.criteria";
import type { ReleaseGateCriteria } from "../../dtos/params/release-gate.criteria";

export interface FirewallStore {
  enterAsync(gate: EnterGateCriteria, signal?: AbortSignal): Promise<GateCheckModel>;
  releaseAsync(gate: ReleaseGateCriteria, signal?: AbortSignal): Promise<void>;
  listBansAsync(page: ListBansCriteria, signal?: AbortSignal): Promise<BanPageModel>;
  unbanAsync(identifier: string, signal?: AbortSignal): Promise<boolean>;
}
