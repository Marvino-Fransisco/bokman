import { describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import { createApi } from "@/hosts/api/api";
import { authenticated, createAccessPlugin, hasPermission } from "@/platform/http/access";
import { createDenyAllAccessChecker } from "@/platform/http/deny-all-access-checker";
import { httpErrorPlugin } from "@/platform/http/http-error.plugin";

const get = (path: string) => new Request(`http://localhost${path}`);

describe("http pipeline", () => {
  test("health answers in the envelope", async () => {
    const response = await createApi("/api", createDenyAllAccessChecker()).handle(
      get("/api/health"),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { status: "ok" }, error: null });
  });

  test("an unknown route answers 404 in the envelope", async () => {
    const response = await createApi("/api", createDenyAllAccessChecker()).handle(
      get("/api/missing"),
    );

    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ data: null, error: { code: "Api.NotFound" } });
  });

  test("a protected route rejects an unknown caller", async () => {
    const app = new Elysia()
      .use(httpErrorPlugin)
      .use(createAccessPlugin(createDenyAllAccessChecker()))
      .get("/", () => "secret", { access: authenticated });

    expect((await app.handle(get("/"))).status).toBe(401);
  });

  test("a permission is checked after sign-in", async () => {
    const checker = {
      isAuthenticatedAsync: async () => true,
      hasPermissionAsync: async () => false,
    };

    const app = new Elysia()
      .use(httpErrorPlugin)
      .use(createAccessPlugin(checker))
      .get("/", () => "secret", { access: hasPermission("order.manage") });

    expect((await app.handle(get("/"))).status).toBe(403);
  });
});
