import { readSettings, type Scope } from "../lib/claude-config.js";
import type { Slot } from "../lib/types.js";

export async function readMcpServers(scope: Scope): Promise<Slot[]> {
  const settings = await readSettings(scope);
  const mcpServers = settings.mcpServers;
  if (!mcpServers) return [];

  return Object.entries(mcpServers).map(([name, config]) => {
    const args = config.args ? config.args.join(" ") : "";
    const description = `command: ${config.command}${args ? `\nargs: ${args}` : ""}`;

    return {
      id: `mcp-${name}`,
      name,
      category: "mcp-server" as const,
      description,
    };
  });
}
