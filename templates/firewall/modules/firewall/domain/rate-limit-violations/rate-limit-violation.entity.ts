import type { BaseEntity } from "@/shared-kernel/domain/entities/base-entity";
import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { IDENTIFIER_MAX_LENGTH } from "../shared/constants/firewall";
import type { IdentifierType } from "../shared/enumerations/identifier-type";
import { FirewallError } from "../shared/errors/firewall.error";
import { typeOfIdentifier } from "../shared/value-objects/client-identifier";

export type RateLimitViolation = BaseEntity & {
  readonly identifier: string;
  readonly identifierType: IdentifierType;
  readonly violationCount: number;
  readonly banDurationSeconds: number;
  readonly banExpiresAt: Date;
  readonly isActive: boolean;
  readonly unbannedAt: Date | null;
};

export function createRateLimitViolation(
  id: string,
  identifier: string,
  violationCount: number,
  banDurationSeconds: number,
  banExpiresAt: Date,
  now: Date,
): RateLimitViolation {
  if (identifier.length === 0 || identifier.length > IDENTIFIER_MAX_LENGTH) {
    throw new ErrorException(FirewallError.invalidIdentifier);
  }

  return {
    id,
    identifier,
    identifierType: typeOfIdentifier(identifier),
    violationCount,
    banDurationSeconds,
    banExpiresAt,
    isActive: true,
    unbannedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

export function supersede(violation: RateLimitViolation, now: Date): RateLimitViolation {
  return { ...violation, isActive: false, updatedAt: now };
}

export function unban(violation: RateLimitViolation, now: Date): RateLimitViolation {
  return { ...violation, isActive: false, unbannedAt: now, updatedAt: now };
}
