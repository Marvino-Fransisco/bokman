import type { ErrorDefinition } from "@/shared-kernel/domain/errors/error-definition";

export type GateRequest = {
  readonly userId: string | null;
  readonly address: string | null;
  readonly requestId: string;
  readonly isRateLimited: boolean;
};

export type GateResult = {
  readonly rejection: ErrorDefinition | null;
  readonly retryAfterMs: number | null;
  readonly details: Readonly<Record<string, string | number>> | null;
  readonly isTracked: boolean;
};

export interface RequestGate {
  enterAsync(request: GateRequest, signal?: AbortSignal): Promise<GateResult>;
  releaseAsync(request: GateRequest, signal?: AbortSignal): Promise<void>;
}
