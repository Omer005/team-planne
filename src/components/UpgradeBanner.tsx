import { TASK_LIMIT } from "@/lib/types";
import { SparkIcon } from "./icons";

type Props = {
  onClose: () => void;
};

export default function UpgradeBanner({ onClose }: Props) {
  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 sm:flex-row sm:items-center"
    >
      <div className="flex flex-1 items-start gap-2">
        <SparkIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
        <p className="text-sm">
          <span className="font-semibold">You&apos;ve reached the free limit.</span> The free plan
          allows {TASK_LIMIT} tasks per space. Upgrade to Pro for unlimited tasks.
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-10 flex-1 rounded-lg px-4 text-sm font-semibold text-amber-800 hover:bg-amber-100 sm:flex-none"
        >
          Not now
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-10 flex-1 rounded-lg bg-amber-500 px-4 text-sm font-semibold text-white hover:bg-amber-600 sm:flex-none"
        >
          Upgrade to Pro
        </button>
      </div>
    </div>
  );
}
