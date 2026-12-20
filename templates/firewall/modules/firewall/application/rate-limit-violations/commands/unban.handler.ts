import type { Clock } from "@/shared-kernel/application/contracts/outbound/clock";
import type { UnitOfWork } from "@/shared-kernel/application/contracts/outbound/unit-of-work";
import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { RateLimitViolationError } from "../../../domain/rate-limit-violations/errors/rate-limit-violation.error";
import type { RateLimitViolationRepository } from "../../../domain/rate-limit-violations/rate-limit-violation-repository";
import { unban } from "../../../domain/rate-limit-violations/rate-limit-violation.entity";
import type { FirewallStore } from "../../common/contracts/outbound/firewall-store";
import type { UnbanRequest } from "../dtos/request/unban.request";

export function createUnbanHandler(
  store: FirewallStore,
  violations: RateLimitViolationRepository,
  unitOfWork: UnitOfWork,
  clock: Clock,
) {
  return {
    async handleAsync(request: UnbanRequest, signal?: AbortSignal): Promise<void> {
      if (!(await store.unbanAsync(request.identifier, signal))) {
        throw new ErrorException(RateLimitViolationError.banNotFound);
      }

      await unitOfWork.runAsync(async () => {
        for (const violation of await violations.getActiveAsync(request.identifier, signal)) {
          await violations.saveAsync(unban(violation, clock.now()), signal);
        }
      }, signal);
    },
  };
}
