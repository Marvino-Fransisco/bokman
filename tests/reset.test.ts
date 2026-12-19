import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import { createServer, type Socket } from "node:net";
import { parseRedis } from "../src/commands/reset/redis";
import { reset } from "../src/commands/reset/reset";

const stored = new Map<string, string>();
const received: string[][] = [];

function answer([name, ...words]: string[]): string {
  if (name === "AUTH" || name === "SELECT") return "+OK\r\n";
  if (name === "ZREM") return ":1\r\n";
  if (name === "UNLINK") return `:${words.filter((key) => stored.delete(key)).length}\r\n`;
  const [cursor, , pattern] = words;
  const keys = [...stored.keys()].filter((key) => key.startsWith(pattern!.slice(0, -1)));
  const half = Math.ceil(keys.length / 2);
  const page = cursor === "0" ? keys.slice(0, half) : keys.slice(half);
  const items = page.map((key) => `$${Buffer.byteLength(key)}\r\n${key}\r\n`).join("");
  return `*2\r\n$1\r\n${cursor === "0" ? "7" : "0"}\r\n*${page.length}\r\n${items}`;
}

const sockets = new Set<Socket>();
const server = createServer((socket) => {
  sockets.add(socket);
  socket.on("data", (data) => {
    const words = data
      .toString()
      .split("\r\n")
      .filter((_, index) => index > 0 && index % 2 === 0);
    received.push(words);
    const reply = answer(words);
    socket.write(reply.slice(0, 3));
    setTimeout(() => socket.write(reply.slice(3)), 1);
  });
});
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address() as { port: number };
afterAll(() => {
  sockets.forEach((socket) => socket.destroy());
  server.close();
});

const options = {
  all: false,
  yes: true,
  redis: `redis://:word@127.0.0.1:${port}/2`,
  prefix: "shop",
  environment: "development",
};

beforeEach(() => {
  stored.clear();
  received.length = 0;
  for (const id of ["ip:10.0.0.1", "ip:10.0.0.2", "u:abc"])
    for (const key of ["ban", "bucket", "count", "strikes", "inflight"]) stored.set(`shop:firewall:${key}:${id}`, "1");
  stored.set("shop:product:1", "keep");
  stored.set("other:firewall:ban:ip:10.0.0.1", "keep");
});

describe("reset firewall", () => {
  test("removes one visitor and leaves the others", async () => {
    expect(await reset("firewall", { ...options, ip: "10.0.0.1" })).toBe(0);
    expect([...stored.keys()].filter((key) => key.endsWith(":ip:10.0.0.1"))).toEqual([
      "other:firewall:ban:ip:10.0.0.1",
    ]);
    expect(stored.size).toBe(12);
    expect(received.map((words) => words[0])).toEqual(["AUTH", "SELECT", "UNLINK", "ZREM"]);
    expect(received.at(-1)).toEqual(["ZREM", "shop:firewall:bans", "ip:10.0.0.1"]);
    await reset("firewall", { ...options, user: "abc" });
    expect(stored.has("shop:firewall:ban:u:abc")).toBe(false);
  });

  test("--all removes only the firewall keys of this prefix", async () => {
    expect(await reset("firewall", { ...options, all: true })).toBe(0);
    expect([...stored.keys()]).toEqual(["shop:product:1", "other:firewall:ban:ip:10.0.0.1"]);
  });

  test("is refused outside development, on a shared Redis and without one clear scope", async () => {
    const { environment: _, ...unset } = options;
    for (const [changed, message] of [
      [{ ...unset, ip: "a" }, "runs only in development"],
      [{ ...options, ip: "a", environment: "production" }, "runs only in development"],
      [{ ...options, ip: "a", redis: "redis://10.1.2.3:6379" }, "is not local"],
      [{ ...options, ip: "a", prefix: "*" }, "no valid key prefix"],
      [options, "Use: bokman reset firewall"],
      [{ ...options, all: true, ip: "a" }, "Use: bokman reset firewall"],
      [{ ...options, all: true, yes: false }, "not a terminal"],
    ] as const)
      expect(reset("firewall", changed)).rejects.toThrow(message);
    expect(received).toEqual([]);
    expect(stored.size).toBe(17);
  });

  test("says when Redis is not there", async () => {
    expect(await reset("firewall", { ...options, ip: "a", redis: "redis://127.0.0.1:1" })).toBe(1);
  });

  test("reads the usual ways to write an address", () => {
    expect(parseRedis("localhost")).toMatchObject({ host: "localhost", port: 6379, password: "" });
    expect(parseRedis("redis://me:a%40b@[::1]:6380/3")).toEqual({
      host: "::1",
      port: 6380,
      username: "me",
      password: "a@b",
      database: "3",
    });
    expect(parseRedis("http://localhost")).toBeUndefined();
  });
});
