"use client";

import { useEffect, useState } from "react";
import { createTask, deleteTask, fetchTasks, LimitError, updateTask } from "@/lib/fakeApi";
import { can } from "@/lib/permissions";
import { TASK_LIMIT, type Role, type Space, type Task, type TaskInput } from "@/lib/types";

export type LoadStatus = "loading" | "ready" | "error";
export type ActionResult = "ok" | "failed" | "forbidden" | "limit";

type Loaded = { space: Space; attempt: number; status: "ready" | "error"; tasks: Task[] };
type ActionError = { space: Space; message: string; retry: () => void };

/**
 * Loads the tasks of one space and exposes guarded actions.
 * Permissions and the task limit are enforced here, not only in the UI.
 */
export function useTasks(space: Space, role: Role) {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState<ActionError | null>(null);
  const [upgradeSpace, setUpgradeSpace] = useState<Space | null>(null);

  useEffect(() => {
    let active = true; // ignore results that arrive after switching space
    fetchTasks(space).then(
      (tasks) => active && setLoaded({ space, attempt, status: "ready", tasks }),
      () => active && setLoaded({ space, attempt, status: "error", tasks: [] }),
    );
    return () => {
      active = false;
    };
  }, [space, attempt]);

  // The loaded data only counts if it belongs to the current space and attempt.
  const isCurrent = loaded?.space === space && loaded.attempt === attempt;
  const status: LoadStatus = isCurrent ? loaded.status : "loading";
  const tasks = isCurrent ? loaded.tasks : [];
  const isFull = tasks.length >= TASK_LIMIT;

  /** Runs an API call, applies its result to the list, or records a retryable error. */
  async function run(
    call: () => Promise<(list: Task[]) => Task[]>,
    failMessage: string,
    retry: () => void,
  ): Promise<ActionResult> {
    setPending(true);
    setActionError(null);
    try {
      const apply = await call();
      setLoaded((prev) => (prev?.space === space ? { ...prev, tasks: apply(prev.tasks) } : prev));
      return "ok";
    } catch (error) {
      if (error instanceof LimitError) {
        setUpgradeSpace(space);
        return "limit";
      }
      setActionError({ space, message: failMessage, retry });
      return "failed";
    } finally {
      setPending(false);
    }
  }

  async function addTask(input: TaskInput): Promise<ActionResult> {
    if (!can(space, role, "add")) return "forbidden";
    if (isFull) {
      setUpgradeSpace(space); // do not call the API
      return "limit";
    }
    return run(
      async () => {
        const task = await createTask(space, input);
        return (list) => [...list, task];
      },
      `Couldn't add "${input.title}".`,
      () => void addTask(input),
    );
  }

  async function editTask(id: string, changes: Partial<TaskInput>): Promise<ActionResult> {
    if (!can(space, role, "edit")) return "forbidden";
    return run(
      async () => {
        const task = await updateTask(space, id, changes);
        return (list) => list.map((t) => (t.id === id ? task : t));
      },
      changes.status === "done" && Object.keys(changes).length === 1
        ? "Couldn't complete the task."
        : "Couldn't save your changes.",
      () => void editTask(id, changes),
    );
  }

  async function completeTask(id: string): Promise<ActionResult> {
    return editTask(id, { status: "done" });
  }

  async function removeTask(id: string): Promise<ActionResult> {
    if (!can(space, role, "delete")) return "forbidden";
    return run(
      async () => {
        await deleteTask(space, id);
        return (list) => list.filter((t) => t.id !== id);
      },
      "Couldn't delete the task.",
      () => void removeTask(id),
    );
  }

  return {
    tasks: [...tasks].sort((a, b) => a.createdAt - b.createdAt),
    status,
    pending,
    isFull,
    reload: () => setAttempt((n) => n + 1),
    actionError: actionError?.space === space ? actionError : null,
    dismissError: () => setActionError(null),
    upgradeVisible: upgradeSpace === space,
    showUpgrade: () => setUpgradeSpace(space),
    hideUpgrade: () => setUpgradeSpace(null),
    addTask,
    editTask,
    completeTask,
    removeTask,
  };
}
