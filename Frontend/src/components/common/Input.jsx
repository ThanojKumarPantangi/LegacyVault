import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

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
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;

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
            type={inputType}
            id={id}
            disabled={disabled}
            placeholder={placeholder}
            aria-invalid={error ? "true" : undefined}
            className={`w-full h-10 ${Icon ? "pl-9.5" : "pl-3.5"} ${
              isPassword ? "pr-10" : "pr-3.5"
            } text-sm bg-[var(--bg-surface)] border ${
              error
                ? "border-[var(--status-danger)] focus:ring-2 focus:ring-[var(--status-danger-tint)]"
                : "border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--focus-ring)]"
            } rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition-colors duration-150 disabled:opacity-55 disabled:bg-[var(--bg-subtle)] disabled:cursor-not-allowed`}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={disabled}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] cursor-pointer disabled:opacity-50"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          )}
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
