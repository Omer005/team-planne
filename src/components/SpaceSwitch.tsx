import { SPACES, type Space } from "@/lib/types";

type Props = {
  value: Space;
  onChange: (space: Space) => void;
};

export default function SpaceSwitch({ value, onChange }: Props) {
  return (
    <div
      role="group"
      aria-label="Space"
      className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/70 p-1 sm:w-64"
    >
      {SPACES.map((space) => {
        const active = space.value === value;
        return (
          <button
            key={space.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(space.value)}
            className={`h-10 rounded-lg text-sm font-semibold transition ${
              active ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {space.label}
          </button>
        );
      })}
    </div>
  );
}
