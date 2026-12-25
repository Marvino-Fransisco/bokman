import { afterAll, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { checkEnv } from "../src/commands/check/env";

const base = mkdtempSync(path.join(tmpdir(), "bokman-env-"));
const output = spyOn(console, "log").mockImplementation(() => {});
afterAll(() => {
  output.mockRestore();
  rmSync(base, { recursive: true, force: true });
});
beforeEach(() => {
  output.mockClear();
});

function project(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(base, "project-"));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }
  return root;
}
function run(root: string, list = false): string {
  expect(checkEnv(root, list)).toBe(0);
  return output.mock.calls.map(([line]) => String(line)).join("\n");
}
const row = (text: string, name: string) =>
  text
    .split("\n")
    .find((line) => line.startsWith(`  ${name} `))
    ?.trim()
    .replace(/ +/g, " ");

describe("check env", () => {
  test("a project without .env is skipped", () => {
    expect(run(project({ ".env.example": "OLD=1\n" }))).toContain("ENV SKIPPED");
  });

  test("unused keys are named with their line and never with their value", () => {
    const text = run(
      project({
        "src/hosts/api/main.ts":
          '// OLD_TOKEN was read here\nconst a = process.env.API_KEY;\nconst b = process.env["API_URL"];\nconst { MODE } = process.env;\n',
        "src/hosts/api/http/configurations/http.options.ts": "const schema = z.object({ PORT: z.coerce.number() });\n",
        "tests/a.test.ts": "const url = process.env.TEST_DATABASE_URL;\n",
        "docker-compose.yml": '# GONE_PORT\nports: ["${POSTGRES_PORT:-5432}:5432"]\n',
        "README.md": "OLD_TOKEN\n",
        ".env.example": "OLD_TOKEN=\n",
        ".env": [
          "# local",
          "API_KEY=hidden-value",
          "export API_URL='http://localhost'",
          "MODE=x",
          "PORT=3000",
          "TEST_DATABASE_URL=hidden-value",
          "POSTGRES_PORT=5433",
          "NODE_ENV=development",
          'CERTIFICATE="first',
          "HIDDEN_LINE=hidden-value",
          'last"',
          "PROT=hidden-value",
          "OLD_TOKEN=hidden-value",
          "GONE_PORT=1",
        ].join("\n"),
        ".env.local": "API_KEI=hidden-value\n",
      }),
    );
    expect(text).toContain("ENV WARNING: 5 of 12 key(s) in .env, .env.local");
    for (const line of [".env:9  CERTIFICATE", ".env:12  PROT", ".env:13  OLD_TOKEN", ".env:14  GONE_PORT"])
      expect(text).toContain(line);
    expect(text).toContain(".env.local:1  API_KEI");
    expect(text).not.toMatch(/hidden-value|HIDDEN_LINE/);
  });

  test("a file where every key is read is fine", () => {
    const root = project({ "src/a.ts": "process.env.API_KEY;\n", ".env": "API_KEY=1\n" });
    expect(run(root)).toContain("ENV OK: 1 key(s) in .env, all used");
  });

  test("--list shows every variable with its type, default and rules, and leaves .env closed", () => {
    const text = run(
      project({
        "src/hosts/api/http/constants/http.ts":
          'export const DEFAULT_PORT = 3_000;\nexport const MODES = ["Open", "Closed"] as const;\n',
        "src/hosts/api/http/configurations/http.options.ts": `
          const whole = z.coerce.number().int();
          const schema = z.object({
            PORT: whole.min(1).max(65_535).default(DEFAULT_PORT),
            BATCH: whole.positive(),
            MODE: z.enum(MODES).default("Closed"),
            API_URL: z.url(),
            API_PREFIX: z.string().regex(/^\\/api$/).default("/api"),
            API_KEY: z.string({ error: "needed" }).min(1),
            LOCAL: z.stringbool().default(false),
            NOTE: z.string().optional(),
          });`,
        "src/modules/order/application/common/constants/order.ts": "export const ORDER = { LIMIT: z.string() };\n",
        "src/hosts/api/main.ts":
          'const a = process.env.PORT;\nconst b = Number(process.env.RETRIES ?? 3);\nconst { REGION = "eu" } = process.env;\n',
        "tests/a.test.ts": "process.env.TEST_DATABASE_URL;\n",
        ".env": "PORT=env-file-value\n",
      }),
      true,
    );
    expect(text).toContain("ENV LIST: 10 variable(s)");
    expect(row(text, "PORT")).toBe("PORT int 3000 1 to 65535");
    expect(row(text, "BATCH")).toBe("BATCH int - required, more than 0");
    expect(row(text, "MODE")).toBe("MODE enum Closed one of Open, Closed");
    expect(row(text, "API_URL")).toBe("API_URL url - required");
    expect(row(text, "API_PREFIX")).toBe("API_PREFIX string /api matches /^\\/api$/");
    expect(row(text, "API_KEY")).toBe("API_KEY string - required, length at least 1");
    expect(row(text, "LOCAL")).toBe("LOCAL boolean false");
    expect(row(text, "NOTE")).toBe("NOTE string -");
    expect(row(text, "RETRIES")).toBe("RETRIES number 3 not validated");
    expect(row(text, "REGION")).toBe("REGION string eu not validated");
    expect(text).not.toMatch(/env-file-value|LIMIT|TEST_DATABASE_URL/);
  });
});
