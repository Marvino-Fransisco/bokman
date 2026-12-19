import type { WriteViolationsRequest } from "../../application/rate-limit-violations/dtos/request/write-violations.request";

export interface FirewallWorkerModule {
  waitForViolationsAsync(signal?: AbortSignal): Promise<void>;
  writeViolationsAsync(request: WriteViolationsRequest, signal?: AbortSignal): Promise<number>;
}
