import type { AccessChecker } from "./access";

export function createDenyAllAccessChecker(): AccessChecker {
  return {
    isAuthenticatedAsync: async () => false,
    hasPermissionAsync: async () => false,
    getCallerIdAsync: async () => null,
  };
}
