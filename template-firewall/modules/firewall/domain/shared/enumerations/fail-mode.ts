export const FAIL_MODES = ["Closed", "Open"] as const;

export type FailMode = (typeof FAIL_MODES)[number];
