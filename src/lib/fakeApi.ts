import { TASK_LIMIT, type Space, type Status, type Task, type TaskInput } from "./types";

const DELAY_MS = 1000;
const FAILURE_RATE = 0.2;

export class ApiError extends Error {}
export class LimitError extends ApiError {}

const storageKey = (space: Space) => `team-planner:${space}`;

const STATUS_VALUES: Status[] = ["todo", "doing", "done"];

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.title === "string" &&
    typeof t.dueDate === "string" &&
    typeof t.createdAt === "number" &&
    STATUS_VALUES.includes(t.status as Status)
  );
}

function readTasks(space: Space): Task[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey(space)) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isTask) : [];
  } catch {
    return []; // corrupted data: start fresh rather than crash
  }
}

function writeTasks(space: Space, tasks: Task[]): void {
  localStorage.setItem(storageKey(space), JSON.stringify(tasks));
}

/** Simulates network latency and an unreliable server. */
async function simulateNetwork(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  if (Math.random() < FAILURE_RATE) {
    throw new ApiError("The server did not respond. Please try again.");
  }
}

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function fetchTasks(space: Space): Promise<Task[]> {
  await simulateNetwork();
  return readTasks(space);
}

export async function createTask(space: Space, input: TaskInput): Promise<Task> {
  await simulateNetwork();
  const tasks = readTasks(space);
  // Server-side safety net; the UI checks the limit before calling.
  if (tasks.length >= TASK_LIMIT) throw new LimitError("Task limit reached.");
  const task: Task = { ...input, id: newId(), createdAt: Date.now() };
  writeTasks(space, [...tasks, task]);
  return task;
}

export async function updateTask(
  space: Space,
  id: string,
  changes: Partial<TaskInput>,
): Promise<Task> {
  await simulateNetwork();
  const tasks = readTasks(space);
  const existing = tasks.find((t) => t.id === id);
  if (!existing) throw new ApiError("This task no longer exists.");
  const updated: Task = { ...existing, ...changes };
  writeTasks(space, tasks.map((t) => (t.id === id ? updated : t)));
  return updated;
}

export async function deleteTask(space: Space, id: string): Promise<void> {
  await simulateNetwork();
  writeTasks(space, readTasks(space).filter((t) => t.id !== id));
}
