import { z } from "zod";

const schema = z.object({
  REDIS_URL: z.url({ protocol: /^rediss?$/ }),
  REDIS_KEY_PREFIX: z.string().regex(/^[a-z0-9-]+$/),
});

export type RedisOptions = {
  readonly url: string;
  readonly keyPrefix: string;
};

export function readRedisOptions(
  environment: Readonly<Record<string, string | undefined>>,
): RedisOptions {
  const values = schema.parse(environment);

  return { url: values.REDIS_URL, keyPrefix: values.REDIS_KEY_PREFIX };
}
