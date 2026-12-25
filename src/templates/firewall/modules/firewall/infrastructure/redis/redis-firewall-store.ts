import type { RedisConnection } from "@/modules/key-value/api/public/redis-connection";
import type { Clock } from "@/shared-kernel/application/contracts/outbound/clock";
import type { FirewallStore } from "../../application/common/contracts/outbound/firewall-store";
import {
  BAN_KEY,
  BANS_KEY,
  BUCKET_KEY,
  COUNT_KEY,
  IN_FLIGHT_KEY,
  STRIKES_KEY,
} from "./constants/firewall-keys";
import { ENTER_SCRIPT } from "./scripts/enter";
import { LIST_BANS_SCRIPT } from "./scripts/list-bans";
import { RELEASE_SCRIPT } from "./scripts/release";
import { UNBAN_SCRIPT } from "./scripts/unban";
import { toBanPage, toGateCheck } from "./serializers/firewall-reply";

export function createRedisFirewallStore(redis: RedisConnection, clock: Clock): FirewallStore {
  return {
    async enterAsync(gate, signal) {
      const reply = await redis.evaluateAsync(
        ENTER_SCRIPT,
        [
          ...[BAN_KEY, BUCKET_KEY, COUNT_KEY, STRIKES_KEY, IN_FLIGHT_KEY].map(
            (key) => key + gate.identifier,
          ),
          BANS_KEY,
        ],
        [
          gate.identifier,
          gate.requestId,
          gate.isRateLimited ? "1" : "0",
          String(gate.tokenLimit),
          String(gate.tokensPerSecond),
          String(gate.concurrencyLimit),
          String(gate.inFlightLifetimeMs),
          String(gate.banRequestsPerMinute),
          String(gate.strikeResetSeconds),
          gate.banDurationsSeconds.join(","),
        ],
        signal,
      );

      return toGateCheck(reply, clock.now());
    },

    async releaseAsync(gate, signal) {
      await redis.evaluateAsync(
        RELEASE_SCRIPT,
        [IN_FLIGHT_KEY + gate.identifier],
        [gate.requestId],
        signal,
      );
    },

    async listBansAsync(page, signal) {
      const values = [String(page.offset), String(page.limit)];

      return toBanPage(await redis.evaluateAsync(LIST_BANS_SCRIPT, [BANS_KEY], values, signal));
    },

    async unbanAsync(identifier, signal) {
      const keys = [BAN_KEY + identifier, STRIKES_KEY + identifier, BANS_KEY];

      return Number(await redis.evaluateAsync(UNBAN_SCRIPT, keys, [identifier], signal)) === 1;
    },
  };
}
