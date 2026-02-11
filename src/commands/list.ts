import type { SlotCategory } from "../lib/types.js";
import type { Slot } from "../lib/types.js";
import * as ui from "../lib/ui.js";
import { readMcpServers } from "../readers/mcp-server.js";
import { readPlugins } from "../readers/plugin.js";
import { readSkills } from "../readers/skill.js";

interface ListOptions {
  category?: string;
}

export async function listCommand(options: ListOptions): Promise<void> {
  console.log(ui.header("現在の Claude Code 設定"));

  const categoryFilter = options.category as SlotCategory | undefined;

  const allSlots: Slot[] = [];

  // Gather from both scopes
  const [userMcp, projectMcp] = await Promise.all([
    readMcpServers("user"),
    readMcpServers("project"),
  ]);
  const [userPlugins, projectPlugins] = await Promise.all([
    readPlugins("user"),
    readPlugins("project"),
  ]);
  const [userSkills, projectSkills] = await Promise.all([
    readSkills("user"),
    readSkills("project"),
  ]);

  allSlots.push(...userMcp, ...projectMcp);
  allSlots.push(...userPlugins, ...projectPlugins);
  allSlots.push(...userSkills, ...projectSkills);

  // Deduplicate by id
  const seen = new Set<string>();
  const uniqueSlots = allSlots.filter((slot) => {
    if (seen.has(slot.id)) return false;
    seen.add(slot.id);
    return true;
  });

  // Filter by category if specified
  const filtered = categoryFilter
    ? uniqueSlots.filter((s) => s.category === categoryFilter)
    : uniqueSlots;

  if (filtered.length === 0) {
    console.log(ui.dim("設定が見つかりませんでした。"));
    return;
  }

  // Group by category
  const grouped = new Map<SlotCategory, Slot[]>();
  for (const slot of filtered) {
    const existing = grouped.get(slot.category) ?? [];
    existing.push(slot);
    grouped.set(slot.category, existing);
  }

  for (const [category, slots] of grouped) {
    console.log(ui.sectionHeader(`${ui.categoryLabel(category)} (${slots.length})`));
    for (const slot of slots) {
      const desc = slot.description.split("\n")[0].slice(0, 60);
      console.log(ui.slotLine(slot.name, desc));
    }
    console.log("");
  }

  console.log(ui.divider());
  console.log(ui.dim(`合計: ${filtered.length} 件`));
}
