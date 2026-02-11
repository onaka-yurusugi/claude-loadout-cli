import { readdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { getSkillsDir, type Scope } from "../lib/claude-config.js";
import type { Slot } from "../lib/types.js";

export async function readSkills(scope: Scope): Promise<Slot[]> {
  const skillsDir = getSkillsDir(scope);
  if (!existsSync(skillsDir)) return [];

  try {
    const entries = await readdir(skillsDir, { withFileTypes: true });
    const slots: Slot[] = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const skillFile = join(skillsDir, entry.name, "SKILL.md");
      if (!existsSync(skillFile)) continue;

      const content = await readFile(skillFile, "utf-8");
      const firstLine = content.split("\n")[0]?.replace(/^#+\s*/, "").trim();

      slots.push({
        id: `skill-${entry.name}`,
        name: firstLine || entry.name,
        category: "skill" as const,
        description: content.slice(0, 200),
      });
    }

    return slots;
  } catch {
    return [];
  }
}
