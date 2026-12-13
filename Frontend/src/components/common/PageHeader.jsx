import React from "react";

const PageHeader = ({ title, subtitle, action, breadcrumb }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 mb-7 border-b border-[var(--border-subtle)]">
      <div className="space-y-1 min-w-0">
        {breadcrumb && (
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {breadcrumb}
          </div>
        )}
        <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && (
        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-end">
          {action}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
