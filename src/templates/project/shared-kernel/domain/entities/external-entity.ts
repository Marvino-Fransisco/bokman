import { EMPTY_EXTERNAL_ID } from "../constants/external-id";
import { ErrorException } from "../errors/error-exception";
import { SharedError } from "../errors/shared.error";
import type { BaseEntity } from "./base-entity";

export type ExternalEntity = BaseEntity;

export function externalId(id: string): string {
  if (EMPTY_EXTERNAL_ID.test(id.trim())) {
    throw new ErrorException(SharedError.externalIdRequired);
  }

  return id;
}
