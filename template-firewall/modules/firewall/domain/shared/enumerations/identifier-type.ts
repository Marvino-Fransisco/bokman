export const IDENTIFIER_TYPES = ["UserId", "IpAddress"] as const;

export type IdentifierType = (typeof IDENTIFIER_TYPES)[number];
