import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import Button from "./Button.jsx";

const ErrorState = ({
  title = "Unable to load records",
  message = "An error occurred while retrieving this data.",
  onRetry,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-10 border border-[var(--status-danger-border)] rounded-xl bg-[var(--status-danger-tint)] max-w-md mx-auto my-6">
      <div className="w-10 h-10 rounded-lg bg-[var(--bg-surface)] text-[var(--status-danger)] border border-[var(--status-danger-border)] flex items-center justify-center mb-3">
        <AlertCircle className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 mb-5 leading-relaxed max-w-xs">
        {message}
      </p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} icon={RefreshCw}>
          Retry request
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
