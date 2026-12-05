"use client";

import RoleSelector from "@/components/RoleSelector";
import SpaceSwitch from "@/components/SpaceSwitch";
import TaskBoard from "@/components/TaskBoard";
import { usePrefs } from "@/hooks/usePrefs";

export default function Home() {
  const { space, role, setSpace, setRole } = usePrefs();

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-12">
      <header className="mb-6 space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Team Planner
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Plan your own tasks and your team&apos;s, side by side.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SpaceSwitch value={space} onChange={setSpace} />
          {space === "team" && <RoleSelector value={role} onChange={setRole} />}
        </div>
      </header>

      {/* key: a fresh board per space, so forms and messages never leak across spaces */}
      <TaskBoard key={space} space={space} role={role} />
    </main>
  );
}
