import type { ReactNode } from "react";
import type { LoadStatus } from "@/hooks/useTasks";
import ErrorMessage from "./ErrorMessage";

type Props = {
  status: LoadStatus;
  isEmpty: boolean;
  emptyHint: string;
  onRetry: () => void;
  children: ReactNode;
};

/** Wraps the task rows with the loading, error and empty states. */
export default function TaskList({ status, isEmpty, emptyHint, onRetry, children }: Props) {
  if (status === "loading") {
    return (
      <div aria-busy="true" aria-label="Loading tasks" className="space-y-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex h-[66px] animate-pulse items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
            <div className="h-6 w-6 rounded-full bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-2/3 rounded bg-slate-200" />
              <div className="h-3 w-1/3 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (status === "error") {
    return <ErrorMessage message="Couldn't load your tasks." onRetry={onRetry} />;
  }

  if (isEmpty) {
    return (
      <div className="rounded-xl border-2 border-dashed border-slate-200 px-6 py-12 text-center">
        <p className="text-3xl" aria-hidden="true">
          🗒️
        </p>
        <p className="mt-2 font-semibold text-slate-800">No tasks yet</p>
        <p className="mt-1 text-sm text-slate-500">{emptyHint}</p>
      </div>
    );
  }

  return <ul className="space-y-2">{children}</ul>;
}
