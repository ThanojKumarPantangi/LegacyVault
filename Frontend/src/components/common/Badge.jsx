import React from "react";

const STATUS_MAP = {
  active: {
    container: "bg-[var(--status-success-tint)] text-[var(--status-success)] border-[var(--status-success-border)]",
    dot: "bg-[var(--status-success)]",
  },
  approved: {
    container: "bg-[var(--status-success-tint)] text-[var(--status-success)] border-[var(--status-success-border)]",
    dot: "bg-[var(--status-success)]",
  },
  released: {
    container: "bg-[var(--accent-primary-tint)] text-[var(--accent-primary-ink)] border-[var(--accent-primary-border)]",
    dot: "bg-[var(--accent-primary-ink)]",
  },
  pending: {
    container: "bg-[var(--status-warning-tint)] text-[var(--status-warning)] border-[var(--status-warning-border)]",
    dot: "bg-[var(--status-warning)]",
  },
  verification_required: {
    container: "bg-[var(--status-warning-tint)] text-[var(--status-warning)] border-[var(--status-warning-border)]",
    dot: "bg-[var(--status-warning)]",
  },
  admin_review: {
    container: "bg-[var(--status-info-tint)] text-[var(--status-info)] border-[var(--status-info-border)]",
    dot: "bg-[var(--status-info)]",
  },
  nominee_requested: {
    container: "bg-[var(--accent-seal-tint)] text-[var(--accent-seal)] border-[var(--accent-seal-border)]",
    dot: "bg-[var(--accent-seal)]",
  },
  failed: {
    container: "bg-[var(--status-danger-tint)] text-[var(--status-danger)] border-[var(--status-danger-border)]",
    dot: "bg-[var(--status-danger)]",
  },
  rejected: {
    container: "bg-[var(--status-danger-tint)] text-[var(--status-danger)] border-[var(--status-danger-border)]",
    dot: "bg-[var(--status-danger)]",
  },
  seal: {
    container: "bg-[var(--accent-seal-tint)] text-[var(--accent-seal)] border-[var(--accent-seal-border)]",
    dot: "bg-[var(--accent-seal)]",
  },
  default: {
    container: "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]",
    dot: "bg-[var(--text-muted)]",
  },
};

const Badge = ({ children, status = "default", className = "", dot = false }) => {
  const key = (status || "default").toLowerCase();
  const style = STATUS_MAP[key] || STATUS_MAP.default;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium border select-none leading-tight ${style.container} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
