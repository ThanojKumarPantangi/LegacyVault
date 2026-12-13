import React from "react";

const BrandMark = ({ subtitle, seal = false, compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`shrink-0 rounded-lg flex items-center justify-center border transition-colors ${
          compact ? "w-7 h-7" : "w-8 h-8"
        } ${
          seal
            ? "bg-[var(--bg-subtle)] border-[var(--accent-seal-border)] text-[var(--accent-seal)]"
            : "bg-[var(--accent-primary)] border-[var(--accent-primary-border)] text-white"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={compact ? "w-4 h-4" : "w-4.5 h-4.5"}
          aria-hidden="true"
        >
          <path
            d="M12 3.25L18.75 6.2V11.35C18.75 15.7 15.9 19.25 12 20.6C8.1 19.25 5.25 15.7 5.25 11.35V6.2L12 3.25Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <circle
            cx="12"
            cy="10.75"
            r="1.75"
            fill={seal ? "currentColor" : "#C7A664"}
          />
          <path
            d="M12 12.5V15.4"
            stroke={seal ? "currentColor" : "#C7A664"}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col min-w-0">
        <span
          className={`font-semibold text-[var(--text-primary)] tracking-tight leading-tight ${
            compact ? "text-sm" : "text-[15px]"
          }`}
        >
          LegacyVault
        </span>
        {subtitle && (
          <span
            className={`text-[11px] leading-tight truncate ${
              seal ? "text-[var(--accent-seal)] font-medium" : "text-[var(--text-muted)]"
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default BrandMark;
