import React from "react";
import { ChevronDown } from "lucide-react";

const Select = React.forwardRef(
  (
    {
      label,
      options = [],
      error,
      helperText,
      disabled = false,
      required = false,
      className = "",
      id,
      placeholder = "Select an option",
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
          <select
            ref={ref}
            id={id}
            disabled={disabled}
            aria-invalid={error ? "true" : undefined}
            className={`w-full h-10 appearance-none px-3.5 pr-9 text-sm bg-[var(--bg-surface)] border ${
              error
                ? "border-[var(--status-danger)] focus:ring-2 focus:ring-[var(--status-danger-tint)]"
                : "border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--focus-ring)]"
            } rounded-lg text-[var(--text-primary)] focus:outline-none transition-colors duration-150 disabled:opacity-55 disabled:bg-[var(--bg-subtle)] disabled:cursor-not-allowed cursor-pointer`}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
              >
                {opt.label}
              </option>
            ))}
          </select>
          <div className="absolute right-3 pointer-events-none text-[var(--text-muted)]">
            <ChevronDown className="w-4 h-4" />
          </div>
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

Select.displayName = "Select";

export default Select;
