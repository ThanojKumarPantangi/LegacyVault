import React from "react";

const Textarea = React.forwardRef(
  (
    {
      label,
      placeholder = "",
      error,
      helperText,
      disabled = false,
      required = false,
      className = "",
      textareaClassName = "",
      id,
      rows = 3,
      labelIcon: LabelIcon,
      ...props
    },
    ref
  ) => {
    return (
      <div className={`flex flex-col gap-1.5 w-full ${className}`}>
        {label && (
          <label
            htmlFor={id}
            className="text-xs font-medium text-[var(--text-secondary)] select-none flex items-center gap-1.5"
          >
            {LabelIcon && <LabelIcon className="w-3.5 h-3.5 text-[var(--accent-primary-ink)]" />}
            <span>
              {label}
              {required && <span className="text-[var(--status-danger)] ml-1">*</span>}
            </span>
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={error ? "true" : undefined}
          className={`w-full px-3.5 py-2.5 text-sm bg-[var(--bg-surface)] border ${
            error
              ? "border-[var(--status-danger)] focus:ring-2 focus:ring-[var(--status-danger-tint)]"
              : "border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--focus-ring)]"
          } rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition-colors duration-150 disabled:opacity-55 disabled:bg-[var(--bg-subtle)] disabled:cursor-not-allowed ${textareaClassName}`}
          {...props}
        />
        {error && (
          <span className="text-xs font-medium text-[var(--status-danger)]">
            {error}
          </span>
        )}
        {!error && helperText && (
          <span className="text-xs text-[var(--text-muted)] leading-relaxed">
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export default Textarea;
