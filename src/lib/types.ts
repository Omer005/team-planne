export type Space = "personal" | "team";
export type Role = "owner" | "member" | "guest";
export type Status = "todo" | "doing" | "done";

export type Task = {
  id: string;
  title: string;
  dueDate: string; // "YYYY-MM-DD"
  status: Status;
  createdAt: number;
};

/** Fields the user fills in when adding or editing a task. */
export type TaskInput = Pick<Task, "title" | "dueDate" | "status">;

export const SPACES: { value: Space; label: string }[] = [
  { value: "personal", label: "Personal" },
  { value: "team", label: "Team" },
];

export const ROLES: { value: Role; label: string }[] = [
  { value: "owner", label: "Owner" },
  { value: "member", label: "Member" },
  { value: "guest", label: "Guest" },
];

export const STATUSES: { value: Status; label: string }[] = [
  { value: "todo", label: "To do" },
  { value: "doing", label: "Doing" },
  { value: "done", label: "Done" },
];

/** Free plan: maximum number of tasks per space. */
export const TASK_LIMIT = 5;
