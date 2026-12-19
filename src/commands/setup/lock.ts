import { version } from "../shared/context";
import type { Plan } from "../shared/plan";

export const LOCK = ".agents/bokman.json";
export type Lock = { version: string; files: Record<string, string>; packages?: string[]; created?: string[] };

export function readLock(plan: Plan): Lock | undefined {
  return plan.exists(LOCK) ? (JSON.parse(plan.read(LOCK)) as Lock) : undefined;
}

export function writeLock(plan: Plan, lock: Omit<Lock, "version">): void {
  const { files, packages = [], created = [] } = lock;
  const text =
    JSON.stringify(
      { version, files, ...(packages.length > 0 ? { packages } : {}), ...(created.length > 0 ? { created } : {}) },
      null,
      2,
    ) + "\n";
  if (!plan.exists(LOCK) || plan.read(LOCK) !== text) plan.write(LOCK, text);
}
