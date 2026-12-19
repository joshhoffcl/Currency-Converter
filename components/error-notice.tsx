import { CircleAlert, RotateCw } from "lucide-react";

type ErrorNoticeProps = {
  message: string;
  onRetry: () => void;
};

export function ErrorNotice({ message, onRetry }: ErrorNoticeProps) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <p className="flex min-w-0 flex-1 basis-56 items-start gap-2 text-sm text-danger">
        <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
        {message}
      </p>
      <button type="button" onClick={onRetry} className="button">
        <RotateCw aria-hidden className="size-4" />
        Try again
      </button>
    </div>
  );
}
