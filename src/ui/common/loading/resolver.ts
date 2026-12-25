import { loadingClass } from "./variants";

export function resolveLoading(loading: boolean | undefined) {
  return loading ? ({ "aria-busy": true, inert: true, "data-loading": "" } as const) : {};
}

export function resolveLoadingClass(loading: boolean | undefined) {
  return loading ? loadingClass : undefined;
}
