export type ViolationModel = {
  readonly identifier: string;
  readonly strike: number;
  readonly banSeconds: number;
  readonly banExpiresAt: Date;
};
