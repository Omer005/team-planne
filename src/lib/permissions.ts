import type { Role, Space } from "./types";

export type Action = "view" | "add" | "edit" | "delete";

const TEAM_RULES: Record<Role, Record<Action, boolean>> = {
  owner: { view: true, add: true, edit: true, delete: true },
  member: { view: true, add: true, edit: true, delete: false },
  guest: { view: true, add: false, edit: false, delete: false },
};

/**
 * Single source of truth for what the user may do.
 * Roles only apply in the Team space; in Personal everything is allowed.
 * "edit" also covers completing a task.
 */
export function can(space: Space, role: Role, action: Action): boolean {
  if (space === "personal") return true;
  return TEAM_RULES[role][action];
}
