import React from "react";
import { Plus } from "lucide-react";
import Button from "./Button.jsx";

const EmptyState = ({
  title = "No records yet",
  description = "Create a new record to get started.",
  icon: Icon,
  actionText,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-12 sm:py-14 border border-dashed border-[var(--border-strong)] rounded-xl bg-[var(--bg-surface)] max-w-lg mx-auto my-6">
      {Icon && (
        <div className="w-11 h-11 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)] flex items-center justify-center mb-4">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 mb-6 max-w-sm leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <Button onClick={onAction} icon={Plus} size="md">
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
