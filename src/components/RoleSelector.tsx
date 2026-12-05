import { ROLES, type Role } from "@/lib/types";

type Props = {
  value: Role;
  onChange: (role: Role) => void;
};

export default function RoleSelector({ value, onChange }: Props) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
      Acting as
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Role)}
        className="h-10 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
      >
        {ROLES.map((role) => (
          <option key={role.value} value={role.value}>
            {role.label}
          </option>
        ))}
      </select>
    </label>
  );
}
