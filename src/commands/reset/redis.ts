import { connect } from "node:net";

export type RedisTarget = { host: string; port: number; username: string; password: string; database: string };
type Reply = string | number | null | Error | Reply[];

const PORT = 6379;
const TIMEOUT = 5000;
const CRLF = "\r\n";

export function parseRedis(text: string): RedisTarget | undefined {
  const url = URL.parse(text.includes("://") ? text : `redis://${text}`);
  if (!url || url.protocol !== "redis:" || !url.hostname) return undefined;
  return {
    host: url.hostname.replace(/^\[|\]$/g, ""),
    port: Number(url.port || PORT),
    username: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
  };
}

function parse(data: Buffer, at = 0): [Reply, number] | undefined {
  const end = data.indexOf(CRLF, at);
  if (end < 0) return undefined;
  const line = data.toString("utf8", at + 1, end);
  const next = end + CRLF.length;
  const kind = String.fromCharCode(data[at]!);
  if (kind === "+") return [line, next];
  if (kind === "-") return [new Error(line), next];
  if (kind === ":") return [Number(line), next];
  const size = Number(line);
  if (size < 0) return [null, next];
  if (kind === "$")
    return data.length < next + size + CRLF.length
      ? undefined
      : [data.toString("utf8", next, next + size), next + size + CRLF.length];
  const items: Reply[] = [];
  let position = next;
  while (items.length < size) {
    const item = parse(data, position);
    if (!item) return undefined;
    items.push(item[0]);
    position = item[1];
  }
  return [items, position];
}

const encode = (words: string[]) =>
  `*${words.length}${CRLF}${words.map((word) => `$${Buffer.byteLength(word)}${CRLF}${word}${CRLF}`).join("")}`;

export class Redis {
  private readonly waiting: { resolve: (reply: Reply) => void; reject: (error: Error) => void }[] = [];
  private readonly socket;
  private data = Buffer.alloc(0);

  private constructor(target: RedisTarget) {
    this.socket = connect({ host: target.host, port: target.port });
    this.socket.setTimeout(TIMEOUT, () => this.socket.destroy(new Error("Redis did not answer in time")));
    this.socket.on("data", (chunk: Buffer) => this.read(chunk));
    this.socket.on("error", (error) => this.fail(error));
    this.socket.on("close", () => this.fail(new Error("Redis closed the connection")));
  }

  static async open(target: RedisTarget): Promise<Redis> {
    const redis = new Redis(target);
    if (target.password) await redis.send("AUTH", ...(target.username ? [target.username] : []), target.password);
    if (target.database) await redis.send("SELECT", target.database);
    return redis;
  }

  async send(...words: string[]): Promise<Reply> {
    const reply = await new Promise<Reply>((resolve, reject) => {
      this.waiting.push({ resolve, reject });
      this.socket.write(encode(words));
    });
    if (reply instanceof Error) throw reply;
    return reply;
  }

  async keys(pattern: string): Promise<string[]> {
    const found = new Set<string>();
    let cursor = "0";
    do {
      const [next, keys] = (await this.send("SCAN", cursor, "MATCH", pattern, "COUNT", "500")) as [string, string[]];
      keys.forEach((key) => found.add(key));
      cursor = next;
    } while (cursor !== "0");
    return [...found];
  }

  close(): void {
    this.socket.end();
  }

  private fail(error: Error): void {
    this.waiting.splice(0).forEach((item) => item.reject(error));
  }

  private read(chunk: Buffer): void {
    this.data = Buffer.concat([this.data, chunk]);
    for (let found = parse(this.data); found; found = parse(this.data)) {
      this.data = this.data.subarray(found[1]);
      this.waiting.shift()?.resolve(found[0]);
    }
  }
}
