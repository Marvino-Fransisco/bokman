import type { ViolationModel } from "../../dtos/params/violation.model";

export interface ViolationQueue {
  enqueue(violation: ViolationModel): void;
  waitAsync(signal?: AbortSignal): Promise<void>;
  take(maxCount: number): readonly ViolationModel[];
}
