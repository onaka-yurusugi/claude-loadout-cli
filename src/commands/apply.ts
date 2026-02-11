import type { Scope } from "../lib/claude-config.js";
import { decodeFormation, extractEncodedFromUrl } from "../lib/encoding.js";
import type { SlotCategory } from "../lib/types.js";
import * as ui from "../lib/ui.js";
import { installMcpServer } from "../installers/mcp-server.js";
import { installPlugin } from "../installers/plugin.js";
import { installSkill } from "../installers/skill.js";

interface ApplyOptions {
  dryRun: boolean;
  scope: Scope;
}

export async function applyCommand(
  input: string,
  options: ApplyOptions
): Promise<void> {
  const encoded = extractEncodedFromUrl(input);
  const formation = decodeFormation(encoded);

  if (!formation) {
    console.log(ui.error("ロードアウトのデコードに失敗しました。URLまたはエンコード文字列を確認してください。"));
    process.exit(1);
  }

  console.log(ui.header(formation.title));
  if (formation.author) {
    console.log(ui.dim(`by ${formation.author}`));
  }
  if (formation.description) {
    console.log(ui.dim(formation.description));
  }
  if (formation.scenario) {
    console.log(ui.dim(`🎯 ${formation.scenario}`));
  }
  console.log(ui.divider());

  if (options.dryRun) {
    console.log(ui.warning("ドライランモード — 変更は適用されません\n"));
  }

  console.log(ui.info(`スコープ: ${options.scope}`));
  console.log(ui.info(`スロット数: ${formation.slots.length}\n`));

  // Group slots by category
  const grouped = new Map<SlotCategory, typeof formation.slots>();
  for (const slot of formation.slots) {
    const existing = grouped.get(slot.category) ?? [];
    existing.push(slot);
    grouped.set(slot.category, existing);
  }

  // Process each category
  for (const [category, slots] of grouped) {
    console.log(ui.sectionHeader(ui.categoryLabel(category)));

    for (const slot of slots) {
      const shortDesc = slot.description.split("\n")[0].slice(0, 60);
      console.log(ui.slotLine(slot.name, shortDesc));

      switch (category) {
        case "mcp-server":
          installMcpServer(slot, options.scope, options.dryRun);
          break;
        case "plugin":
          installPlugin(slot, options.scope, options.dryRun);
          break;
        case "skill":
          await installSkill(slot, options.scope, options.dryRun);
          break;
        default:
          if (!options.dryRun) {
            console.log(ui.warning(`カテゴリ "${category}" のインストーラーは未実装です`));
          } else {
            console.log(ui.info(`[dry-run] カテゴリ "${category}" — スキップ`));
          }
      }
    }
    console.log("");
  }

  if (!options.dryRun) {
    console.log(ui.divider());
    console.log(ui.success("ロードアウトの適用が完了しました！"));
  }
}
