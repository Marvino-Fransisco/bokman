import { describe, expect, test } from "bun:test";
import { readFirewallOptions } from "@/modules/firewall/infrastructure/redis/configurations/firewall.options";

describe("firewall options", () => {
  test("are safe without any variable", () => {
    expect(readFirewallOptions({})).toMatchObject({
      isEnabled: true,
      failMode: "Closed",
      ban: { durationsSeconds: [60, 300, 3600, 86_400] },
    });
  });

  test("read the ban steps and refuse a limit of zero", () => {
    expect(
      readFirewallOptions({ FIREWALL_BAN_DURATIONS_SECONDS: "1,2" }).ban.durationsSeconds,
    ).toEqual([1, 2]);

    expect(() => readFirewallOptions({ FIREWALL_TOKEN_LIMIT: "0" })).toThrow(
      "Firewall.InvalidSettings",
    );
  });

  test("the firewall cannot be turned off in production", () => {
    expect(readFirewallOptions({ FIREWALL_ENABLED: "false" }).isEnabled).toBe(false);

    expect(() =>
      readFirewallOptions({ FIREWALL_ENABLED: "false", NODE_ENV: "production" }),
    ).toThrow("Firewall.DisabledInProduction");
  });
});
