export const IDENTIFIER_MAX_LENGTH = 200;
export const USER_PREFIX = "u:";
export const ADDRESS_PREFIX = "ip:";
export const UNKNOWN_ADDRESS = "unknown";
export const MAPPED_IPV4 = /^::ffff:(?=\d+\.)/i;

const MINUTE = 60;
const FIVE_MINUTES = 300;
const HOUR = 3600;
const DAY = 86_400;

export const DEFAULT_BAN_DURATIONS_SECONDS: readonly number[] = [MINUTE, FIVE_MINUTES, HOUR, DAY];
