import { AlertIcon } from "./icons";

type Props = {
  message: string;
  onRetry: () => void;
  onDismiss?: () => void;
};

export default function ErrorMessage({ message, onRetry, onDismiss }: Props) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 sm:flex-row sm:items-center"
    >
      <div className="flex flex-1 items-start gap-2">
        <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="text-sm">
          <span className="font-semibold">{message}</span> The server did not respond.
        </p>
      </div>
      <div className="flex gap-2">
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="h-10 flex-1 rounded-lg px-4 text-sm font-semibold text-red-700 hover:bg-red-100 sm:flex-none"
          >
            Dismiss
          </button>
        )}
        <button
          type="button"
          onClick={onRetry}
          className="h-10 flex-1 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 sm:flex-none"
        >
          Retry
        </button>
      </div>
    </div>
  );
}
