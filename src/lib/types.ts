export type SlotCategory =
  | "model"
  | "plugin"
  | "skill"
  | "claude-md"
  | "mcp-server"
  | "hook"
  | "custom";

export type Slot = {
  id: string;
  name: string;
  category: SlotCategory;
  description: string;
};

export type Formation = {
  title: string;
  description: string;
  author: string;
  scenario: string;
  slots: Slot[];
  v: 1;
};
