import type { Formation, Slot } from "../lib/types.js";
import { buildShareUrl } from "../lib/encoding.js";
import * as ui from "../lib/ui.js";
import { readMcpServers } from "../readers/mcp-server.js";
import { readPlugins } from "../readers/plugin.js";
import { readSkills } from "../readers/skill.js";

interface ExportOptions {
  title?: string;
  author?: string;
}

export async function exportCommand(options: ExportOptions): Promise<void> {
  console.log(ui.header("ロードアウトのエクスポート"));

  // Gather all slots
  const allSlots: Slot[] = [];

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

  // Deduplicate
  const seen = new Set<string>();
  const uniqueSlots = allSlots.filter((slot) => {
    if (seen.has(slot.id)) return false;
    seen.add(slot.id);
    return true;
  });

  if (uniqueSlots.length === 0) {
    console.log(ui.warning("エクスポートする設定が見つかりませんでした。"));
    return;
  }

  const formation: Formation = {
    title: options.title || "My Claude Loadout",
    description: `Exported ${uniqueSlots.length} items`,
    author: options.author || "",
    scenario: "",
    slots: uniqueSlots,
    v: 1,
  };

  const shareUrl = buildShareUrl(formation);

  console.log(ui.sectionHeader("Formation"));
  console.log(ui.dim(`タイトル: ${formation.title}`));
  console.log(ui.dim(`著者: ${formation.author || "(未設定)"}`));
  console.log(ui.dim(`スロット数: ${uniqueSlots.length}`));
  console.log("");

  console.log(ui.sectionHeader("共有URL"));
  console.log(`\n  ${shareUrl}\n`);

  console.log(ui.divider());
  console.log(ui.success("上記のURLをコピーして共有してください！"));
}
