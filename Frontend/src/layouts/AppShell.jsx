import React, { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../features/auth/authSlice.js";
import ThemeToggle from "../components/common/ThemeToggle.jsx";
import BrandMark from "../components/common/BrandMark.jsx";
import { LogOut, Menu, X } from "lucide-react";

const AppShell = ({
  navigation = [],
  homePath = "/user/dashboard",
  brandSubtitle = "Asset vault",
  roleLabel = "Vault owner",
  seal = false,
  footerAction = null,
  topStatus = null,
}) => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/login");
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const isActive = (path) => location.pathname === path;
  const currentRoute = navigation.find((item) => isActive(item.href));

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "LV";

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-40 bg-[var(--bg-surface)]/95 backdrop-blur-sm border-b border-[var(--border-subtle)] px-4 h-14 flex items-center justify-between w-full">
        <Link to={homePath} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-lg">
          <BrandMark subtitle={seal ? "Admin console" : undefined} seal={seal} compact />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
          </button>
        </div>
      </header>

      {/* Sidebar Rail */}
      <aside
        className={`fixed md:sticky top-0 left-0 w-60 h-screen bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] px-3.5 py-4 flex flex-col z-50 transition-transform duration-200 ease-out md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
        aria-label="Primary navigation"
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-1.5 pb-4 mb-4 border-b border-[var(--border-subtle)]">
          <Link
            to={homePath}
            onClick={() => setMobileMenuOpen(false)}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-lg"
          >
            <BrandMark subtitle={brandSubtitle} seal={seal} />
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="md:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account Summary */}
        <div className="mb-4 px-2.5 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-lg font-semibold text-xs flex items-center justify-center shrink-0 border ${
              seal
                ? "bg-[var(--accent-seal-tint)] text-[var(--accent-seal)] border-[var(--accent-seal-border)]"
                : "bg-[var(--accent-primary-tint)] text-[var(--accent-primary-ink)] border-[var(--accent-primary-border)]"
            }`}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
              {user?.name || "Account"}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  seal ? "bg-[var(--accent-seal)]" : "bg-[var(--status-success)]"
                }`}
              />
              <span className="text-[11px] text-[var(--text-muted)] truncate">
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors duration-150 cursor-pointer border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                  active
                    ? seal
                      ? "bg-[var(--accent-seal-tint)] text-[var(--text-primary)] border-[var(--accent-seal-border)] font-semibold"
                      : "bg-[var(--accent-primary-tint)] text-[var(--text-primary)] border-[var(--accent-primary-border)] font-semibold"
                    : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] font-medium"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active
                      ? seal
                        ? "text-[var(--accent-seal)]"
                        : "text-[var(--accent-primary-ink)]"
                      : "text-[var(--text-muted)]"
                  }`}
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Rail */}
        <div className="pt-3 mt-4 border-t border-[var(--border-subtle)] space-y-1">
          {footerAction && (
            <div onClick={() => setMobileMenuOpen(false)}>{footerAction}</div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--status-danger-tint)] hover:text-[var(--status-danger)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <LogOut className="w-4 h-4 shrink-0 opacity-75" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/55 backdrop-blur-[1px] z-40 md:hidden"
          aria-hidden="true"
        />
      )}

      {/* Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Desktop Utility Bar */}
        <header className="hidden md:flex sticky top-0 z-30 h-14 px-6 lg:px-10 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-sm items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] min-w-0">
            <span>{brandSubtitle}</span>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[var(--text-primary)] truncate">
              {currentRoute?.name || "Workspace"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {topStatus}
            <ThemeToggle showLabel />
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="max-w-6xl mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppShell;
