export type EnterGateCriteria = {
  readonly identifier: string;
  readonly requestId: string;
  readonly isRateLimited: boolean;
  readonly tokenLimit: number;
  readonly tokensPerSecond: number;
  readonly concurrencyLimit: number;
  readonly inFlightLifetimeMs: number;
  readonly banRequestsPerMinute: number;
  readonly strikeResetSeconds: number;
  readonly banDurationsSeconds: readonly number[];
};
