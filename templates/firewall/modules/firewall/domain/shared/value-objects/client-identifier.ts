import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import {
  ADDRESS_PREFIX,
  IDENTIFIER_MAX_LENGTH,
  MAPPED_IPV4,
  UNKNOWN_ADDRESS,
  USER_PREFIX,
} from "../constants/firewall";
import type { IdentifierType } from "../enumerations/identifier-type";
import { FirewallError } from "../errors/firewall.error";

export type ClientIdentifier = {
  readonly value: string;
  readonly type: IdentifierType;
};

export function typeOfIdentifier(identifier: string): IdentifierType {
  return identifier.startsWith(USER_PREFIX) ? "UserId" : "IpAddress";
}

export function createClientIdentifier(
  userId: string | null,
  address: string | null,
): ClientIdentifier {
  const known = address?.trim().replace(MAPPED_IPV4, "") || UNKNOWN_ADDRESS;
  const value = userId === null ? ADDRESS_PREFIX + known : USER_PREFIX + userId;

  if (value.length > IDENTIFIER_MAX_LENGTH) {
    throw new ErrorException(FirewallError.invalidIdentifier);
  }

  return { value, type: typeOfIdentifier(value) };
}
