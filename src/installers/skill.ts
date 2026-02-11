import { writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Slot } from "../lib/types.js";
import type { Scope } from "../lib/claude-config.js";
import { getSkillsDir } from "../lib/claude-config.js";
import * as ui from "../lib/ui.js";

export async function installSkill(
  slot: Slot,
  scope: Scope,
  dryRun: boolean
): Promise<void> {
  const skillsDir = getSkillsDir(scope);
  const skillName = slot.name.replace(/[^a-zA-Z0-9_-]/g, "-").toLowerCase();
  const skillDir = join(skillsDir, skillName);
  const skillFile = join(skillDir, "SKILL.md");

  if (dryRun) {
    console.log(ui.info(`[dry-run] ${skillFile} にスキルを作成`));
    console.log(ui.dim(`内容: ${slot.description.slice(0, 100)}...`));
    return;
  }

  try {
    if (!existsSync(skillDir)) {
      await mkdir(skillDir, { recursive: true });
    }

    const content = slot.description || `# ${slot.name}\n\nSkill installed via claude-loadout.\n`;
    await writeFile(skillFile, content, "utf-8");
    console.log(ui.success(`Skill "${slot.name}" を配置しました → ${skillFile}`));
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.log(ui.error(`Skill "${slot.name}" の配置に失敗: ${msg}`));
  }
}
