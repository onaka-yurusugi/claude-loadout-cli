import { Command } from "commander";
import { applyCommand } from "./commands/apply.js";
import { listCommand } from "./commands/list.js";
import { exportCommand } from "./commands/export.js";

const program = new Command();

program
  .name("claude-loadout")
  .description("⚔ Claude Code のロードアウトを管理するCLIツール")
  .version("0.1.0");

program
  .command("apply")
  .description("共有URLからロードアウトを適用する")
  .argument("<url>", "共有URL または エンコード済み文字列")
  .option("--dry-run", "実行せずに適用内容を確認する", false)
  .option("--scope <scope>", "適用スコープ (user / project)", "user")
  .action(async (url: string, opts: { dryRun: boolean; scope: string }) => {
    await applyCommand(url, {
      dryRun: opts.dryRun,
      scope: opts.scope as "user" | "project",
    });
  });

program
  .command("list")
  .description("現在の Claude Code 設定を一覧表示する")
  .option("--category <category>", "カテゴリで絞り込み (mcp-server / plugin / skill)")
  .action(async (opts: { category?: string }) => {
    await listCommand(opts);
  });

program
  .command("export")
  .description("現在の設定を共有URLにエクスポートする")
  .option("--title <title>", "ロードアウトのタイトル")
  .option("--author <author>", "著者名")
  .action(async (opts: { title?: string; author?: string }) => {
    await exportCommand(opts);
  });

program.parse();
