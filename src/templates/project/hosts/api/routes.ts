import { Elysia } from "elysia";
import type { AccessPlugin } from "@/shared-kernel/modules/http/access";

export function createRoutes(_access: AccessPlugin) {
  return new Elysia();
}
