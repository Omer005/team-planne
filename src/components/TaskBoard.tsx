"use client";

import { useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { can } from "@/lib/permissions";
import { TASK_LIMIT, type Role, type Space, type TaskInput } from "@/lib/types";
import ErrorMessage from "./ErrorMessage";
import { EyeIcon, PlusIcon, Spinner } from "./icons";
import TaskForm from "./TaskForm";
import TaskItem from "./TaskItem";
import TaskList from "./TaskList";
import UpgradeBanner from "./UpgradeBanner";

type Props = {
  space: Space;
  role: Role;
};

const ROLE_NOTES: Partial<Record<Role, string>> = {
  member: "As a Member you can add, edit and complete tasks, but not delete them.",
  guest: "Guest access is view only.",
};

/** Everything below the header for one space. Remounted when the space changes. */
export default function TaskBoard({ space, role }: Props) {
  const board = useTasks(space, role);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const canAdd = can(space, role, "add");
  const canEdit = can(space, role, "edit");
  const canDelete = can(space, role, "delete");
  const ready = board.status === "ready";
  const roleNote = space === "team" ? ROLE_NOTES[role] : undefined;

  function openAddForm() {
    if (board.isFull) {
      board.showUpgrade(); // 6th task: show the upgrade message, never call the API
      return;
    }
    setEditingId(null);
    setAdding(true);
  }

  async function handleAdd(input: TaskInput) {
    await board.addTask(input);
    setAdding(false); // on failure the error banner keeps a Retry for this input
  }

  async function handleSave(id: string, input: TaskInput) {
    await board.editTask(id, input);
    setEditingId(null);
  }

  return (
    <section className="space-y-4">
      {roleNote && (
        <p className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600">
          <EyeIcon className="h-4 w-4 shrink-0" />
          {roleNote}
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          {ready ? (
            <span>
              <span className="font-semibold text-slate-900">{board.tasks.length}</span> /{" "}
              {TASK_LIMIT} tasks
            </span>
          ) : (
            <span>&nbsp;</span>
          )}
          {board.pending && (
            <span className="flex items-center gap-1.5 text-indigo-600" role="status">
              <Spinner className="h-4 w-4" /> Saving…
            </span>
          )}
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAddForm}
            disabled={!ready || board.pending || adding}
            className="flex h-11 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            <PlusIcon className="h-4 w-4" strokeWidth={2.5} />
            Add task
          </button>
        )}
      </div>

      {board.upgradeVisible && <UpgradeBanner onClose={board.hideUpgrade} />}

      {board.actionError && (
        <ErrorMessage
          message={board.actionError.message}
          onRetry={board.actionError.retry}
          onDismiss={board.dismissError}
        />
      )}

      {adding && canAdd && (
        <TaskForm
          submitLabel="Add task"
          pending={board.pending}
          onSubmit={handleAdd}
          onCancel={() => setAdding(false)}
        />
      )}

      <TaskList
        status={board.status}
        isEmpty={board.tasks.length === 0}
        emptyHint={
          canAdd
            ? "Add your first task to get started."
            : "Nothing here yet. An Owner or Member can add tasks."
        }
        onRetry={board.reload}
      >
        {board.tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            canEdit={canEdit}
            canDelete={canDelete}
            pending={board.pending}
            editing={canEdit && editingId === task.id}
            onStartEdit={() => {
              setAdding(false);
              setEditingId(task.id);
            }}
            onCancelEdit={() => setEditingId(null)}
            onSave={(input) => handleSave(task.id, input)}
            onComplete={() => board.completeTask(task.id)}
            onDelete={() => board.removeTask(task.id)}
          />
        ))}
      </TaskList>
    </section>
  );
}
