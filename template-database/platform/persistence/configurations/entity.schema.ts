import { timestamp, uuid } from "drizzle-orm/pg-core";

export const entity = {
  id: uuid().primaryKey(),
  createdAt: timestamp({ withTimezone: true }).notNull(),
  updatedAt: timestamp({ withTimezone: true }).notNull(),
  deletedAt: timestamp({ withTimezone: true }),
};
