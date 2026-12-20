import { AsyncLocalStorage } from "node:async_hooks";
import type { UnitOfWork } from "@/shared-kernel/application/contracts/outbound/unit-of-work";
import type { Database, DatabaseContext, Transaction } from "./postgresql/postgres.connection";

const transactions = new AsyncLocalStorage<Transaction>();

export function getConnection(db: Database): DatabaseContext {
  return transactions.getStore() ?? db;
}

export function createDrizzleUnitOfWork(db: Database): UnitOfWork {
  return {
    async runAsync<T>(work: () => Promise<T>): Promise<T> {
      return getConnection(db).transaction((transaction) => transactions.run(transaction, work));
    },
  };
}
