import React from "react";

const Input = React.forwardRef(
  (
    {
      label,
      type = "text",
      placeholder = "",
      error,
      helperText,
      disabled = false,
      required = false,
      className = "",
      id,
      icon: Icon,
      ...props
    },
    ref
  ) => {
    return (
      <div className={`flex flex-col gap-1.5 w-full ${className}`}>
        {label && (
          <label
            htmlFor={id}
            className="text-xs font-medium text-[var(--text-secondary)] select-none flex items-center justify-between"
          >
            <span>
              {label}
              {required && <span className="text-[var(--status-danger)] ml-1">*</span>}
            </span>
          </label>
        )}
        <div className="relative flex items-center">
          {Icon && (
            <div className="absolute left-3 text-[var(--text-muted)] pointer-events-none">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <input
            ref={ref}
            type={type}
            id={id}
            disabled={disabled}
            placeholder={placeholder}
            aria-invalid={error ? "true" : undefined}
            className={`w-full h-10 ${Icon ? "pl-9.5 pr-3.5" : "px-3.5"} text-sm bg-[var(--bg-surface)] border ${
              error
                ? "border-[var(--status-danger)] focus:ring-2 focus:ring-[var(--status-danger-tint)]"
                : "border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--focus-ring)]"
            } rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition-colors duration-150 disabled:opacity-55 disabled:bg-[var(--bg-subtle)] disabled:cursor-not-allowed`}
            {...props}
          />
        </div>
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

Input.displayName = "Input";

export default Input;
