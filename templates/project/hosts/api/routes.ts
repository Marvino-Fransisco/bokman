import { Elysia } from "elysia";
import type { AccessPlugin } from "@/platform/http/access";

export function createRoutes(_access: AccessPlugin) {
  return new Elysia();
}
