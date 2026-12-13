import React from "react";
import Modal from "./Modal.jsx";
import Button from "./Button.jsx";
import { AlertTriangle, MailCheck } from "lucide-react";

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm action",
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  loading = false,
  error = null,
}) => {
  const isDanger = variant === "danger";
  const Icon = isDanger ? AlertTriangle : MailCheck;

  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? undefined : onClose}
      closeOnOverlayClick={!loading}
      title={title}
      size="sm"
      error={error}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-3.5">
          <div
            className={`p-2.5 rounded-lg border shrink-0 mt-0.5 ${
              isDanger
                ? "bg-[var(--status-danger-tint)] text-[var(--status-danger)] border-[var(--status-danger-border)]"
                : "bg-[var(--accent-primary-tint)] text-[var(--accent-primary-ink)] border-[var(--accent-primary-border)]"
            }`}
          >
            <Icon className="w-4.5 h-4.5" />
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {message}
          </p>
        </div>
        <div className="flex justify-end gap-2.5 pt-4 border-t border-[var(--border-subtle)]">
          <Button variant="secondary" size="md" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} size="md" onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
