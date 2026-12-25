import { describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import { allowAnonymous, createAccessPlugin } from "@/shared-kernel/modules/http/access";
import { createDenyAllAccessChecker } from "@/hosts/api/http/deny-all-access-checker";
import { httpErrorPlugin } from "@/hosts/api/http/http-error.plugin";
import { rawResponses } from "@/shared-kernel/modules/http/raw-responses";

describe("raw responses", () => {
  test("an empty reply is a bare 200 unless another status is asked for", async () => {
    const response = rawResponses.empty();

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("");
    expect(rawResponses.empty(204).status).toBe(204);
  });

  test("text is sent as the third party expects it", async () => {
    const response = rawResponses.text("OK", 202);

    expect(response.status).toBe(202);
    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(await response.text()).toBe("OK");
  });

  test("a route marked raw answers what the third party expects", async () => {
    const app = new Elysia()
      .use(httpErrorPlugin)
      .use(createAccessPlugin(createDenyAllAccessChecker()))
      .post("/", () => rawResponses.text("OK"), {
        access: allowAnonymous,
        raw: "Payment provider notification",
      });

    const response = await app.handle(new Request("http://localhost/", { method: "POST" }));

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("OK");
  });

  test("json is sent without the envelope", async () => {
    const response = rawResponses.json({ received: true });

    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toEqual({ received: true });
  });
});
