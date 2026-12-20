import type { Clock } from "@/shared-kernel/application/contracts/outbound/clock";
import type { UnitOfWork } from "@/shared-kernel/application/contracts/outbound/unit-of-work";
import type { RateLimitViolationRepository } from "../../../domain/rate-limit-violations/rate-limit-violation-repository";
import {
  createRateLimitViolation,
  supersede,
} from "../../../domain/rate-limit-violations/rate-limit-violation.entity";
import type { ViolationQueue } from "../../common/contracts/outbound/violation-queue";
import type { WriteViolationsRequest } from "../dtos/request/write-violations.request";

export function createWriteViolationsHandler(
  queue: ViolationQueue,
  violations: RateLimitViolationRepository,
  unitOfWork: UnitOfWork,
  clock: Clock,
) {
  return {
    async handleAsync(request: WriteViolationsRequest, signal?: AbortSignal): Promise<number> {
      const batch = queue.take(request.batchSize);

      if (batch.length === 0) {
        return 0;
      }

      try {
        await unitOfWork.runAsync(async () => {
          for (const { identifier, strike, banSeconds, banExpiresAt } of batch) {
            const now = clock.now();

            for (const previous of await violations.getActiveAsync(identifier, signal)) {
              await violations.saveAsync(supersede(previous, now), signal);
            }

            await violations.addAsync(
              createRateLimitViolation(
                crypto.randomUUID(),
                identifier,
                strike,
                banSeconds,
                banExpiresAt,
                now,
              ),
              signal,
            );
          }
        }, signal);
      } catch (error) {
        batch.forEach((violation) => queue.enqueue(violation));

        throw error;
      }

      return batch.length;
    },
  };
}
