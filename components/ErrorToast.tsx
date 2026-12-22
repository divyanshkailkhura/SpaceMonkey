import React from "react";
import { X } from "lucide-react";

interface ErrorToastProps {
  message: string | null;
  onDismiss: () => void;
}

export const ErrorToast: React.FC<ErrorToastProps> = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div role="alert" className="sky-panel absolute top-20 left-1/2 z-50 flex w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-2 py-1 pr-1 pl-4">
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="grid size-11 place-items-center rounded-md transition-colors hover:bg-accent"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
};
