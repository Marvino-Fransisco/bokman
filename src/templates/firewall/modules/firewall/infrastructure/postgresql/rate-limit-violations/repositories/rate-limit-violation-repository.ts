import { and, eq } from "drizzle-orm";
import { getConnection } from "@/platform/persistence/drizzle-unit-of-work";
import type { Database } from "@/platform/persistence/postgresql/postgres.connection";
import type { RateLimitViolationRepository } from "../../../../domain/rate-limit-violations/rate-limit-violation-repository";
import { rateLimitViolationsTable } from "../configurations/rate-limit-violation.schema";

export function createRateLimitViolationRepository(db: Database): RateLimitViolationRepository {
  return {
    async getActiveAsync(identifier) {
      return getConnection(db)
        .select()
        .from(rateLimitViolationsTable)
        .where(
          and(
            eq(rateLimitViolationsTable.identifier, identifier),
            eq(rateLimitViolationsTable.isActive, true),
          ),
        );
    },

    async addAsync(violation) {
      await getConnection(db).insert(rateLimitViolationsTable).values(violation);
    },

    async saveAsync(violation) {
      await getConnection(db)
        .update(rateLimitViolationsTable)
        .set(violation)
        .where(eq(rateLimitViolationsTable.id, violation.id));
    },
  };
}
