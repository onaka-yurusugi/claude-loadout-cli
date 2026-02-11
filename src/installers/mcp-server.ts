import { execSync } from "node:child_process";
import type { Slot } from "../lib/types.js";
import type { Scope } from "../lib/claude-config.js";
import * as ui from "../lib/ui.js";

export function installMcpServer(
  slot: Slot,
  scope: Scope,
  dryRun: boolean
): void {
  // Slot description for MCP servers should contain the command info
  // Format expected: "command: <command> [args...]"
  // or just the npm package name for npx-based servers
  const desc = slot.description.trim();

  // Try to parse structured description
  const commandMatch = desc.match(/^command:\s*(.+)$/im);
  const argsMatch = desc.match(/^args:\s*(.+)$/im);
  const envMatch = desc.match(/^env:\s*(.+)$/im);

  let command: string;
  let args: string[] = [];

  if (commandMatch) {
    command = commandMatch[1].trim();
    if (argsMatch) {
      args = argsMatch[1]
        .trim()
        .split(/\s+/)
        .filter((a) => a.length > 0);
    }
  } else {
    // Assume the description is a npx-compatible package name
    command = "npx";
    args = ["-y", desc.split(/\s+/)[0]];
  }

  const scopeFlag = scope === "project" ? "--scope project" : "--scope user";
  const argsStr = args.map((a) => JSON.stringify(a)).join(" ");
  const cmdStr = `claude mcp add ${scopeFlag} ${JSON.stringify(slot.name)} ${JSON.stringify(command)}${argsStr ? " " + argsStr : ""}`;

  if (dryRun) {
    console.log(ui.info(`[dry-run] ${cmdStr}`));
    return;
  }

  try {
    const envVars: Record<string, string> = {};
    if (envMatch) {
      const pairs = envMatch[1].trim().split(",");
      for (const pair of pairs) {
        const [key, ...rest] = pair.split("=");
        if (key && rest.length > 0) {
          envVars[key.trim()] = rest.join("=").trim();
        }
      }
    }

    execSync(cmdStr, {
      stdio: "pipe",
      env: { ...process.env, ...envVars },
    });
    console.log(ui.success(`MCP Server "${slot.name}" を追加しました`));
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.log(ui.error(`MCP Server "${slot.name}" の追加に失敗: ${msg}`));
  }
}
