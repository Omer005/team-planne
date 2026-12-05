"use client";

import { formatDueDate, isOverdue } from "@/lib/dates";
import { STATUSES, type Status, type Task, type TaskInput } from "@/lib/types";
import { CalendarIcon, CheckIcon, PencilIcon, TrashIcon } from "./icons";
import TaskForm from "./TaskForm";

type Props = {
  task: Task;
  canEdit: boolean;
  canDelete: boolean;
  pending: boolean;
  editing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSave: (input: TaskInput) => void;
  onComplete: () => void;
  onDelete: () => void;
};

const STATUS_STYLE: Record<Status, string> = {
  todo: "bg-slate-100 text-slate-700",
  doing: "bg-sky-100 text-sky-800",
  done: "bg-emerald-100 text-emerald-800",
};

const iconButton =
  "flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40";

export default function TaskItem(props: Props) {
  const { task, canEdit, canDelete, pending, editing } = props;
  const done = task.status === "done";
  const overdue = !done && isOverdue(task.dueDate);
  const statusLabel = STATUSES.find((s) => s.value === task.status)?.label;

  if (editing) {
    return (
      <li>
        <TaskForm
          initial={task}
          submitLabel="Save changes"
          pending={pending}
          onSubmit={props.onSave}
          onCancel={props.onCancelEdit}
        />
      </li>
    );
  }

  return (
    <li className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 pr-1 shadow-sm sm:gap-3 sm:p-3">
      {canEdit ? (
        <button
          type="button"
          onClick={props.onComplete}
          disabled={pending || done}
          aria-label={done ? "Completed" : `Mark "${task.title}" as done`}
          title={done ? "Completed" : "Mark as done"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full disabled:cursor-default"
        >
          <CompleteCircle done={done} />
        </button>
      ) : (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center">
          <CompleteCircle done={done} />
        </span>
      )}

      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-medium ${done ? "text-slate-400 line-through" : "text-slate-900"}`}
        >
          {task.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-full px-2 py-0.5 font-semibold ${STATUS_STYLE[task.status]}`}>
            {statusLabel}
          </span>
          <span
            className={`flex items-center gap-1 ${overdue ? "font-semibold text-red-600" : "text-slate-500"}`}
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            {formatDueDate(task.dueDate)}
            {overdue && " · Overdue"}
          </span>
        </div>
      </div>

      {canEdit && (
        <button
          type="button"
          onClick={props.onStartEdit}
          disabled={pending}
          aria-label={`Edit "${task.title}"`}
          title="Edit"
          className={iconButton}
        >
          <PencilIcon />
        </button>
      )}
      {canDelete && (
        <button
          type="button"
          onClick={props.onDelete}
          disabled={pending}
          aria-label={`Delete "${task.title}"`}
          title="Delete"
          className={`${iconButton} hover:bg-red-50 hover:text-red-600`}
        >
          <TrashIcon />
        </button>
      )}
    </li>
  );
}

function CompleteCircle({ done }: { done: boolean }) {
  return (
    <span
      className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
        done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 text-transparent"
      }`}
    >
      <CheckIcon className="h-4 w-4" strokeWidth={3} />
    </span>
  );
}
