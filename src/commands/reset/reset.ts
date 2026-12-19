import { existsSync } from "node:fs";
import { UsageError } from "../shared/context";
import { approve } from "../shared/output";
import { parseRedis, Redis } from "./redis";

export type ResetOptions = {
  all: boolean;
  user?: string;
  ip?: string;
  redis?: string;
  environment?: string;
  prefix?: string;
  yes: boolean;
};

const USAGE =
  "Use: bokman reset firewall (--all | --user <id> | --ip <address>) [--redis <url>] [--environment development] [--prefix <prefix>] [--yes]";
const LOCAL = new Set(["localhost", "127.0.0.1", "::1", "host.docker.internal"]);
const KEYS = ["ban", "bucket", "count", "strikes", "inflight"];
const BATCH = 500;
const ENVIRONMENT_FILE = ".env";

async function removeAll(redis: Redis, base: string): Promise<number> {
  const keys = await redis.keys(`${base}*`);
  let removed = 0;
  while (keys.length > 0) removed += Number(await redis.send("UNLINK", ...keys.splice(0, BATCH)));
  return removed;
}

async function removeOne(redis: Redis, base: string, identifier: string): Promise<number> {
  const removed = Number(await redis.send("UNLINK", ...KEYS.map((key) => `${base}${key}:${identifier}`)));
  await redis.send("ZREM", `${base}bans`, identifier);
  return removed;
}

export async function reset(target: string | undefined, options: ResetOptions): Promise<number> {
  const scopes = [options.all, options.user !== undefined, options.ip !== undefined].filter(Boolean).length;
  if (target !== "firewall" || scopes !== 1 || options.user === "" || options.ip === "") throw new UsageError(USAGE);
  if (existsSync(ENVIRONMENT_FILE)) process.loadEnvFile(ENVIRONMENT_FILE);
  const { env } = process;
  const environment = options.environment ?? env["NODE_ENV"];
  if (environment !== "development")
    throw new UsageError(
      `Refused: this runs only in development (now '${environment ?? "unset"}'); set NODE_ENV or pass --environment development`,
    );
  const address = options.redis ?? env["REDIS_URL"];
  if (!address) throw new UsageError("There is no Redis address: pass --redis or set REDIS_URL");
  const server = parseRedis(address);
  if (!server) throw new UsageError("The Redis address is not valid; use redis://localhost:6379");
  if (!LOCAL.has(server.host))
    throw new UsageError(`Refused: the Redis host '${server.host}' is not local, and a shared Redis is never reset`);
  const prefix = options.prefix ?? env["REDIS_KEY_PREFIX"];
  if (!prefix || !/^[a-z0-9-]+$/.test(prefix))
    throw new UsageError("There is no valid key prefix: pass --prefix or set REDIS_KEY_PREFIX");
  const base = `${prefix}:firewall:`;
  const place = `${server.host}:${server.port}`;
  if (options.all && !(await approve(`Delete every key under ${base} on ${place}?`, options.yes))) return 0;
  let redis: Redis | undefined;
  try {
    redis = await Redis.open(server);
    const removed = options.all
      ? await removeAll(redis, base)
      : await removeOne(redis, base, options.user === undefined ? `ip:${options.ip}` : `u:${options.user}`);
    console.log(`RESET ${removed} firewall keys removed from ${place} (prefix ${prefix})`);
    console.log("The ban history in the database is kept");
    return 0;
  } catch (error) {
    console.error(`RESET FAILED on ${place}: ${(error as Error).message || "Redis is not reachable"}`);
    return 1;
  } finally {
    redis?.close();
  }
}
