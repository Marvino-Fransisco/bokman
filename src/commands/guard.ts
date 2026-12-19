import { readFileSync } from "node:fs";

const TEMPLATES = new Set([".env.example", ".env.sample", ".env.template", ".env.dist"]);
const SECRET = /^\.env([.*].*)?$/;
const SEPARATORS = /[\s<>|;&()'"`=,]+/;
const SHELLS = new Set(["bash", "shell", "local_shell", "exec_command", "container.exec"]);
const PATTERNS = new Set(["glob", "find"]);
const FIELDS = ["file_path", "notebook_path", "path", "glob"];
const REASON =
  "Blocked by the bokman env guard: .env files hold secrets; only .env.example, .env.sample, .env.template and .env.dist may be read or changed";

export function isSecretEnvPath(value: unknown): boolean {
  if (typeof value !== "string" || value.length === 0) return false;
  const name = value
    .replace(/[\\/]+$/, "")
    .split(/[\\/]/)
    .pop()!;
  return SECRET.test(name) && !TEMPLATES.has(name);
}

export function blocked(toolName: unknown, toolInput: unknown): boolean {
  const tool = String(toolName ?? "").toLowerCase();
  const input = (toolInput && typeof toolInput === "object" ? toolInput : {}) as Record<string, unknown>;
  if (SHELLS.has(tool)) {
    const command = input["command"] ?? input["cmd"] ?? "";
    return (Array.isArray(command) ? command.join(" ") : String(command)).split(SEPARATORS).some(isSecretEnvPath);
  }
  const edits = Array.isArray(input["edits"])
    ? input["edits"].map((item: { file_path?: unknown } | null) => item?.file_path)
    : [];
  return [...FIELDS.map((field) => input[field]), ...(PATTERNS.has(tool) ? [input["pattern"]] : []), ...edits].some(
    isSecretEnvPath,
  );
}

export function guard(): number {
  const raw = readFileSync(0, "utf8").trim();
  if (raw.length === 0) return 0;
  let call: { tool_name?: unknown; tool_input?: unknown };
  try {
    call = JSON.parse(raw);
  } catch {
    console.error("Blocked by the bokman env guard: the tool call could not be read");
    return 2;
  }
  if (!blocked(call.tool_name, call.tool_input)) return 0;
  console.error(REASON);
  return 2;
}
