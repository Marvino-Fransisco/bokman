import { boolean, index, integer, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { entity } from "@/platform/persistence/configurations/entity.schema";
import { IDENTIFIER_MAX_LENGTH } from "../../../../domain/shared/constants/firewall";
import type { IdentifierType } from "../../../../domain/shared/enumerations/identifier-type";
import { firewallSchema } from "../../configurations/firewall.schema";

export const rateLimitViolationsTable = firewallSchema.table(
  "rate_limit_violations",
  {
    ...entity,
    identifier: varchar({ length: IDENTIFIER_MAX_LENGTH }).notNull(),
    identifierType: text().$type<IdentifierType>().notNull(),
    violationCount: integer().notNull(),
    banDurationSeconds: integer().notNull(),
    banExpiresAt: timestamp({ withTimezone: true }).notNull(),
    isActive: boolean().notNull(),
    unbannedAt: timestamp({ withTimezone: true }),
  },
  (table) => [
    index("ix_rate_limit_violations_identifier_is_active").on(table.identifier, table.isActive),
  ],
);
