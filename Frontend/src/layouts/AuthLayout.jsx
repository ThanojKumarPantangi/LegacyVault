import React from "react";
import { Outlet, Navigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Lock, ShieldCheck, Clock } from "lucide-react";
import ThemeToggle from "../components/common/ThemeToggle.jsx";
import BrandMark from "../components/common/BrandMark.jsx";
import Spinner from "../components/common/Spinner.jsx";

const AuthLayout = ({ redirectIfAuthenticated = true }) => {
  const { isAuthenticated, token, user } = useSelector((state) => state.auth);

  if (redirectIfAuthenticated) {
    if (token && !user) {
      return (
        <div className="min-h-screen bg-[var(--bg-canvas)] flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" className="text-[var(--accent-primary)]" />
          <span className="text-xs font-medium text-[var(--text-muted)]">Loading session...</span>
        </div>
      );
    }

    if (isAuthenticated && user) {
      if (user.role === "ADMIN") return <Navigate to="/admin/dashboard" replace />;
      return <Navigate to="/user/dashboard" replace />;
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-between">
      {/* Top Bar */}
      <header className="w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-sm px-4 sm:px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-lg">
            <BrandMark subtitle="Digital custody" />
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] font-mono">
              <Lock className="w-3 h-3 text-[var(--status-success)]" />
              <span>AES-256-GCM</span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Split Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Custody Context Column */}
          <aside className="hidden lg:block lg:col-span-5 space-y-6 pr-4">
            <div className="space-y-3">
              <h1 className="font-display text-3xl font-medium text-[var(--text-primary)] tracking-tight leading-[1.18]">
                Private digital custody, delivered only when continuity requires it.
              </h1>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-md">
                Keep credentials, recovery phrases, and estate documents encrypted while you are active, with verified handover rules if you become unreachable.
              </p>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-5 space-y-4">
              <div className="flex items-start gap-3">
                <Lock className="w-4 h-4 text-[var(--accent-primary-ink)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Encrypted vault storage
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                    Text credentials and attached documents are encrypted prior to persistence.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-primary-ink)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Email-verified nominees
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                    Recipients must confirm their identity before any inheritance policy can release assets.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[var(--accent-seal)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Multi-stage grace verification
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                    Sign-ins or manual pulse checks reset your inactivity timer and halt pending releases.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Form Surface */}
          <div className="lg:col-span-7 w-full max-w-md mx-auto lg:max-w-lg">
            <div
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-8"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <Outlet />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[var(--border-subtle)] py-4 px-4 sm:px-6 text-xs text-[var(--text-muted)]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} LegacyVault</span>
          <span>Confidential Digital Asset Custody &amp; Succession</span>
        </div>
      </footer>
    </div>
  );
};

export default AuthLayout;
