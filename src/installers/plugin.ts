import { execSync } from "node:child_process";
import type { Slot } from "../lib/types.js";
import type { Scope } from "../lib/claude-config.js";
import * as ui from "../lib/ui.js";

export function installPlugin(
  slot: Slot,
  _scope: Scope,
  dryRun: boolean
): void {
  // Plugin description should contain the package name or install identifier
  const packageName = slot.description.trim() || slot.name;

  const cmdStr = `claude plugin install ${JSON.stringify(packageName)}`;

  if (dryRun) {
    console.log(ui.info(`[dry-run] ${cmdStr}`));
    return;
  }

  try {
    execSync(cmdStr, { stdio: "pipe" });
    console.log(ui.success(`Plugin "${slot.name}" をインストールしました`));
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.log(ui.error(`Plugin "${slot.name}" のインストールに失敗: ${msg}`));
  }
}
