export const SECRETS: readonly (readonly [RegExp, string])[] = [
  [/(?:^|;)\s*(?:password|pwd)\s*=\s*[^;\s]+/i, "A connection string contains a password."],
  [/\b[a-z][a-z0-9+.-]*:\/\/[^/\s:@]+:[^/\s@]+@/i, "A URI contains user credentials."],
  [/\bAKIA[0-9A-Z]{16}\b/, "A string contains an AWS access key."],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "A string contains a private key."],
];

export const secretIn = (text: string): string | undefined => SECRETS.find(([pattern]) => pattern.test(text))?.[1];
