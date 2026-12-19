import path from "node:path";
import { blocked, REASON } from "./commands/check/guard";

type Context = { cwd?: string } | undefined;
type ToolCall = { toolName?: string; input?: unknown };
type Settle = { entries?: unknown[] };
type Handler = (event: never, context: Context) => Promise<unknown>;
type Result = { code: number; stdout: string; stderr: string };
export type PiExtensionApi = {
  on(event: string, handler: Handler): void;
  exec(command: string, args: string[], options: { cwd: string; timeout: number }): Promise<Result>;
};

const CLI = path.join("node_modules", "bokman", "dist", "cli.js");
const TIMEOUT = 120_000;
const FAILED = 2;

export default function bokmanForPi(pi: PiExtensionApi, root: string): void {
  let continued = false;

  pi.on("tool_call", async (event: ToolCall) =>
    blocked(event.toolName, event.input) ? { block: true, reason: REASON } : undefined,
  );

  pi.on("before_agent_start", async (event: { messageType?: string }) => {
    if (event.messageType === "user") continued = false;
  });

  pi.on("agent_before_settle", async (event: Settle) => {
    if (continued) return undefined;
    const result = await pi.exec("node", [CLI, "check", "--hook"], { cwd: root, timeout: TIMEOUT });
    if (result.code !== FAILED) return undefined;
    continued = true;
    const content = `bokman check failed. Fix this before you finish:\n${(result.stderr || result.stdout).trim()}`;
    return {
      entries: [
        ...(event.entries ?? []),
        { type: "custom_message", customType: "bokman-check", content, display: true },
      ],
      continue: true,
    };
  });
}
