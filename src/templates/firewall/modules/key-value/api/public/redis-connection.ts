import { setTimeout } from "node:timers/promises";
import { RedisClient } from "bun";
import { ErrorException } from "@/shared-kernel/domain/errors/error-exception";
import { KeyValueError } from "../../domain/shared/errors/key-value.error";
import type { RedisOptions } from "../../infrastructure/redis/configurations/redis.options";
import {
  ABORT_EVENT,
  CONNECTION_TIMEOUT_MS,
  EVALUATE_COMMAND,
  KEY_SEPARATOR,
  MAX_RECONNECTS,
} from "../../infrastructure/redis/constants/redis";

export interface RedisConnection {
  evaluateAsync(
    script: string,
    keys: readonly string[],
    values: readonly string[],
    signal?: AbortSignal,
  ): Promise<unknown>;
  closeAsync(signal?: AbortSignal): Promise<void>;
}

export async function createRedisConnectionAsync(options: RedisOptions): Promise<RedisConnection> {
  const client = new RedisClient(options.url, {
    connectionTimeout: CONNECTION_TIMEOUT_MS,
    maxRetries: MAX_RECONNECTS,
    enableOfflineQueue: false,
  });

  const isOpen = await Promise.race([
    client.connect().then(
      () => true,
      () => false,
    ),
    setTimeout(CONNECTION_TIMEOUT_MS, false, { ref: false }),
  ]);

  if (!isOpen) {
    client.close();

    throw new ErrorException(KeyValueError.unreachable);
  }

  return {
    async evaluateAsync(script, keys, values, signal) {
      signal?.throwIfAborted();

      const named = keys.map((key) => options.keyPrefix + KEY_SEPARATOR + key);
      const reply = client.send(EVALUATE_COMMAND, [script, String(named.length), ...named, ...values]);

      if (!signal) {
        return reply;
      }

      const cancelled = Promise.withResolvers<never>();
      const cancel = () => cancelled.reject(signal.reason);

      signal.addEventListener(ABORT_EVENT, cancel, { once: true });

      try {
        return await Promise.race([reply, cancelled.promise]);
      } finally {
        signal.removeEventListener(ABORT_EVENT, cancel);
      }
    },
    async closeAsync() {
      client.close();
    },
  };
}
