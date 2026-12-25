import { describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import type { GateRequest, GateResult } from "@/shared-kernel/modules/http/request-gate";
import { createRequestGatePlugin } from "@/hosts/api/http/request-gate.plugin";
import { defineError } from "@/shared-kernel/domain/errors/error-definition";

const allowed: GateResult = { rejection: null, retryAfterMs: null, details: null, isTracked: true };

const refused: GateResult = {
  rejection: defineError("TooManyRequests", "Test.Banned", "Wait."),
  retryAfterMs: 1500,
  details: { strike: 2 },
  isTracked: false,
};

async function withServerAsync(
  result: GateResult,
  work: (url: string, entered: GateRequest[], released: GateRequest[]) => Promise<void>,
) {
  const entered: GateRequest[] = [];
  const released: GateRequest[] = [];

  const gate = {
    enterAsync: async (request: GateRequest) => {
      entered.push(request);

      return result;
    },
    releaseAsync: async (request: GateRequest) => {
      released.push(request);
    },
  };

  const options = {
    addressHeader: "x-forwarded-for",
    openPaths: ["/health"],
    unlimitedPaths: ["/free"],
  };

  const routes = new Elysia()
    .get("/a", () => "a")
    .get("/free", () => "free")
    .get("/health", () => "ok")
    .get("/broken", () => {
      throw new Error("broken");
    });

  const app = new Elysia().use(createRequestGatePlugin(gate, options)).use(routes).listen(0);

  try {
    await work(`http://127.0.0.1:${app.server!.port}`, entered, released);
  } finally {
    await app.stop(true);
  }
}

describe("request gate", () => {
  test("a refused request gets the reason and the time to wait", async () => {
    await withServerAsync(refused, async (url, _, released) => {
      const response = await fetch(`${url}/a`);

      expect([response.status, response.headers.get("retry-after")]).toEqual([429, "2"]);

      expect(await response.json()).toEqual({
        data: null,
        error: { code: "Test.Banned", message: "Wait.", details: { strike: 2 } },
      });

      expect((await fetch(`${url}/health`)).status).toBe(200);
      expect(released).toEqual([]);
    });
  });

  test("an allowed request gives its place back, also when it fails", async () => {
    await withServerAsync(allowed, async (url, entered, released) => {
      for (const path of ["/a", "/broken", "/missing"]) {
        await (await fetch(url + path)).text();
      }

      await Bun.sleep(50);
      expect(released.map((item) => item.requestId)).toEqual(entered.map((item) => item.requestId));
      expect(entered).toHaveLength(3);
    });
  });

  test("the address is the one of the connection or the last one the proxy wrote", async () => {
    await withServerAsync(allowed, async (url, entered) => {
      await fetch(`${url}/free`);
      await fetch(`${url}/a`, { headers: { "x-forwarded-for": "1.1.1.1, 10.0.0.7" } });
      await fetch(`${url}/a`, { headers: { "x-forwarded-for": "not an address" } });

      expect(entered.map((item) => item.address?.replace("::ffff:", ""))).toEqual([
        "127.0.0.1",
        "10.0.0.7",
        "127.0.0.1",
      ]);

      expect(entered.map((item) => item.isRateLimited)).toEqual([false, true, true]);
    });
  });
});
