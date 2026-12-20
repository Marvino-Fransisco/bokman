import { describe, expect, test } from "bun:test";
import { createClientIdentifier } from "@/modules/firewall/domain/shared/value-objects/client-identifier";

describe("client identifier", () => {
  test("prefers the user over the address", () => {
    expect(createClientIdentifier("42", "10.0.0.1")).toEqual({ value: "u:42", type: "UserId" });

    expect(createClientIdentifier(null, "10.0.0.1")).toEqual({
      value: "ip:10.0.0.1",
      type: "IpAddress",
    });
  });

  test("writes an IPv4 address one way and keeps visitors without one together", () => {
    expect(createClientIdentifier(null, "::ffff:10.0.0.1").value).toBe("ip:10.0.0.1");
    expect(createClientIdentifier(null, " ").value).toBe("ip:unknown");
  });

  test("rejects an identifier that is too long", () => {
    expect(() => createClientIdentifier("x".repeat(200), null)).toThrow(
      "Firewall.InvalidIdentifier",
    );
  });
});
