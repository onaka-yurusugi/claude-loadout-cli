import { readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { getClaudeDir, type Scope } from "../lib/claude-config.js";
import type { Slot } from "../lib/types.js";

export async function readPlugins(scope: Scope): Promise<Slot[]> {
  const pluginsDir = join(getClaudeDir(scope), "plugins");
  if (!existsSync(pluginsDir)) return [];

  try {
    const entries = await readdir(pluginsDir, { withFileTypes: true });
    return entries
      .filter((e) => e.isDirectory())
      .map((e) => ({
        id: `plugin-${e.name}`,
        name: e.name,
        category: "plugin" as const,
        description: e.name,
      }));
  } catch {
    return [];
  }
}
