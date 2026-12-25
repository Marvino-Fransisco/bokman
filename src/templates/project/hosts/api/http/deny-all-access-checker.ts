import type { AccessChecker } from "@/shared-kernel/modules/http/access";

export function createDenyAllAccessChecker(): AccessChecker {
  return {
    isAuthenticatedAsync: async () => false,
    hasPermissionAsync: async () => false,
    getCallerIdAsync: async () => null,
  };
}
