import type { IdentifierType } from "../../../../domain/shared/enumerations/identifier-type";

export type BanResponse = {
  readonly identifier: string;
  readonly kind: IdentifierType;
  readonly strike: number;
  readonly expiresAt: Date;
};
