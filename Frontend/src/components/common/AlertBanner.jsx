import React from "react";
import { AlertCircle, CheckCircle2, AlertTriangle, Info } from "lucide-react";

const TONE_MAP = {
  error: {
    container: "bg-[var(--status-danger-tint)] border-[var(--status-danger-border)] text-[var(--status-danger)]",
    icon: AlertCircle,
    role: "alert",
  },
  success: {
    container: "bg-[var(--status-success-tint)] border-[var(--status-success-border)] text-[var(--status-success)]",
    icon: CheckCircle2,
    role: "status",
  },
  warning: {
    container: "bg-[var(--status-warning-tint)] border-[var(--status-warning-border)] text-[var(--status-warning)]",
    icon: AlertTriangle,
    role: "status",
  },
  info: {
    container: "bg-[var(--status-info-tint)] border-[var(--status-info-border)] text-[var(--status-info)]",
    icon: Info,
    role: "status",
  },
};

const AlertBanner = ({ tone = "info", children, className = "" }) => {
  const config = TONE_MAP[tone] || TONE_MAP.info;
  const Icon = config.icon;

  return (
    <div
      role={config.role}
      className={`p-3.5 border rounded-lg text-xs leading-relaxed flex items-start gap-2.5 ${config.container} ${className}`}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1 break-words">{children}</div>
    </div>
  );
};

export default AlertBanner;
