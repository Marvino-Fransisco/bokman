import type { EnterGateRequest } from "../../application/common/dtos/request/enter-gate.request";
import type { ReleaseGateRequest } from "../../application/common/dtos/request/release-gate.request";
import type { EnterGateResponse } from "../../application/common/dtos/response/enter-gate.response";
import type { ListBansRequest } from "../../application/rate-limit-violations/dtos/request/list-bans.request";
import type { UnbanRequest } from "../../application/rate-limit-violations/dtos/request/unban.request";
import type { ListBansResponse } from "../../application/rate-limit-violations/dtos/response/list-bans.response";

export interface FirewallModule {
  enterGateAsync(request: EnterGateRequest, signal?: AbortSignal): Promise<EnterGateResponse>;
  releaseGateAsync(request: ReleaseGateRequest, signal?: AbortSignal): Promise<void>;
  listBansAsync(request: ListBansRequest, signal?: AbortSignal): Promise<ListBansResponse>;
  unbanAsync(request: UnbanRequest, signal?: AbortSignal): Promise<void>;
}
