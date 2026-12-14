import React from "react";
import { useTheme } from "../../context/useTheme.js";
import { Sun, Moon, Monitor } from "lucide-react";

const ThemeToggle = ({ className = "", showLabel = false }) => {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const cycleTheme = () => {
    if (theme === "dark") setTheme("light");
    else if (theme === "light") setTheme("system");
    else setTheme("dark");
  };

  const getLabel = () => {
    if (theme === "system") return "System";
    return theme === "dark" ? "Dark" : "Light";
  };

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className={`inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] text-xs font-medium ${className}`}
      aria-label={`Current theme: ${getLabel()}. Click to switch theme`}
      title={`Theme: ${getLabel()} (click to cycle)`}
    >
      {theme === "system" ? (
        <Monitor className="w-3.5 h-3.5 text-[var(--accent-primary-ink)]" />
      ) : resolvedTheme === "dark" ? (
        <Moon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
      ) : (
        <Sun className="w-3.5 h-3.5 text-[var(--accent-seal)]" />
      )}
      {showLabel && <span>{getLabel()}</span>}
    </button>
  );
};

export default ThemeToggle;
