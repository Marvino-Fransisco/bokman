import type { BanPageModel } from "../../../application/common/dtos/params/ban-page.model";
import type { GateCheckModel } from "../../../application/common/dtos/params/gate-check.model";
import { BAN_ROW_FIELDS } from "../constants/firewall-keys";
import { BANNED_NOW, EMPTY_CHECK } from "../constants/gate-replies";

export function toGateCheck(reply: unknown, now: Date): GateCheckModel {
  const [outcome, value, strike, seconds] = (reply as unknown[]).map(String);

  switch (outcome) {
    case "allowed":
      return { ...EMPTY_CHECK, decision: "Allowed", isTracked: value === "1" };
    case "busy":
      return { ...EMPTY_CHECK, decision: "ConcurrencyLimited" };
    case "limited":
      return { ...EMPTY_CHECK, decision: "RateLimited", retryAfterMs: Number(value) };
    case "banned":
    case BANNED_NOW:
      return {
        ...EMPTY_CHECK,
        decision: "Banned",
        retryAfterMs: Math.max(0, Number(value) - now.getTime()),
        banExpiresAt: new Date(Number(value)),
        strike: Number(strike),
        newBanSeconds: outcome === BANNED_NOW ? Number(seconds) : null,
      };
    default:
      throw new TypeError(`Unexpected firewall reply '${outcome ?? ""}'`);
  }
}

export function toBanPage(reply: unknown): BanPageModel {
  const [total = "0", ...rows] = (reply as unknown[]).map(String);

  const items = Array.from({ length: Math.floor(rows.length / BAN_ROW_FIELDS) }, (_, index) => {
    const [identifier = "", expiry = "", strike = ""] = rows.slice(index * BAN_ROW_FIELDS);

    return { identifier, strike: Number(strike), expiresAt: new Date(Number(expiry)) };
  });

  return { items, total: Number(total) };
}
