export type EnterGateRequest = {
  readonly userId: string | null;
  readonly address: string | null;
  readonly requestId: string;
  readonly isRateLimited: boolean;
};
