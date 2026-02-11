import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export type Scope = "user" | "project";

interface ClaudeSettings {
  mcpServers?: Record<
    string,
    {
      command: string;
      args?: string[];
      env?: Record<string, string>;
    }
  >;
  [key: string]: unknown;
}

function getSettingsPath(scope: Scope): string {
  if (scope === "project") {
    return join(process.cwd(), ".claude", "settings.json");
  }
  return join(homedir(), ".claude", "settings.json");
}

function getSkillsDir(scope: Scope): string {
  if (scope === "project") {
    return join(process.cwd(), ".claude", "skills");
  }
  return join(homedir(), ".claude", "skills");
}

export async function readSettings(scope: Scope): Promise<ClaudeSettings> {
  const path = getSettingsPath(scope);
  if (!existsSync(path)) {
    return {};
  }
  const content = await readFile(path, "utf-8");
  return JSON.parse(content) as ClaudeSettings;
}

export async function writeSettings(
  scope: Scope,
  settings: ClaudeSettings
): Promise<void> {
  const path = getSettingsPath(scope);
  const dir = join(path, "..");
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true });
  }
  await writeFile(path, JSON.stringify(settings, null, 2) + "\n", "utf-8");
}

export function getClaudeDir(scope: Scope): string {
  if (scope === "project") {
    return join(process.cwd(), ".claude");
  }
  return join(homedir(), ".claude");
}

export { getSettingsPath, getSkillsDir };
