import pc from "picocolors";
import type { SlotCategory } from "./types.js";

export function header(text: string): string {
  return pc.bold(pc.cyan(`\n  ⚔ ${text}\n`));
}

export function sectionHeader(text: string): string {
  return pc.bold(pc.yellow(`  ▸ ${text}`));
}

export function slotLine(name: string, description: string): string {
  return `    ${pc.green("•")} ${pc.white(name)} ${pc.dim("—")} ${pc.dim(description)}`;
}

export function success(text: string): string {
  return pc.green(`  ✔ ${text}`);
}

export function error(text: string): string {
  return pc.red(`  ✘ ${text}`);
}

export function warning(text: string): string {
  return pc.yellow(`  ⚠ ${text}`);
}

export function info(text: string): string {
  return pc.cyan(`  ℹ ${text}`);
}

export function dim(text: string): string {
  return pc.dim(`    ${text}`);
}

export function categoryLabel(category: SlotCategory): string {
  const labels: Record<SlotCategory, string> = {
    "mcp-server": "🔌 MCP Servers",
    plugin: "🧩 Plugins",
    skill: "📜 Skills",
    "claude-md": "📝 CLAUDE.md",
    model: "🤖 Model",
    hook: "🪝 Hooks",
    custom: "⚙️  Custom",
  };
  return labels[category] ?? category;
}

export function divider(): string {
  return pc.dim("  " + "─".repeat(48));
}
