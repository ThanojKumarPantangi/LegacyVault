import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import ThemeToggle from "../components/common/ThemeToggle.jsx";
import Button from "../components/common/Button.jsx";
import BrandMark from "../components/common/BrandMark.jsx";
import {
  Lock,
  Users,
  BookOpen,
  HeartPulse,
  Clock,
  ShieldCheck,
  FolderLock,
  CheckCircle2,
} from "lucide-react";

const PROTOCOL_STAGES = [
  {
    id: "active",
    label: "Active custody",
    window: "Continuous",
    status: "Locked",
    summary: "Assets remain encrypted in storage while you sign in or send an inactivity pulse.",
    detail: "Every sign-in, vault update, or manual heartbeat refreshes your last-active timestamp and keeps succession locked.",
  },
  {
    id: "inactivity",
    label: "Inactivity threshold",
    window: "Policy days",
    status: "Armed",
    summary: "When account silence exceeds your configured threshold, verification begins.",
    detail: "Thresholds are defined per policy so different asset sets and nominees can follow distinct timelines.",
  },
  {
    id: "owner-grace",
    label: "Owner availability check",
    window: "Grace window",
    status: "Owner check",
    summary: "LegacyVault contacts you first with a cryptographic availability link.",
    detail: "Confirming availability—or signing into your vault—immediately halts the workflow and restores active custody.",
  },
  {
    id: "nominee-release",
    label: "Nominee verification & release",
    window: "Response window",
    status: "Verified handover",
    summary: "If you do not respond, your verified nominee confirms before assigned assets unlock.",
    detail: "Only assets explicitly mapped to that policy are released, with every event recorded in the access audit log.",
  },
];

const CAPABILITIES = [
  {
    title: "Encrypted asset vault",
    description:
      "Store banking credentials, recovery phrases, private directives, and confidential files encrypted at rest with AES-256-GCM.",
    icon: FolderLock,
    spec: "AES-256-GCM",
  },
  {
    title: "Verified trusted nominees",
    description:
      "Appoint family members, advisors, or executors and require email verification before linking them to any succession policy.",
    icon: Users,
    spec: "Email verified",
  },
  {
    title: "Configurable policy windows",
    description:
      "Define separate inactivity thresholds, owner grace periods, and nominee confirmation windows for each nominee and asset group.",
    icon: BookOpen,
    spec: "Per-policy rules",
  },
  {
    title: "Inactivity pulse & auto-halt",
    description:
      "Routine activity or a single manual pulse signal resets your countdown and cancels any active verification checks.",
    icon: HeartPulse,
    spec: "Instant reset",
  },
  {
    title: "Multi-stage grace verification",
    description:
      "Owner availability is always verified before nominee outreach, preventing accidental disclosure during travel or offline periods.",
    icon: Clock,
    spec: "Two-phase check",
  },
  {
    title: "Access claims & audit trail",
    description:
      "Review every claim status, verification step, and release timestamp from your personal access log.",
    icon: ShieldCheck,
    spec: "Full history",
  },
];

const LIFECYCLE = [
  {
    title: "Deposit and encrypt",
    description:
      "Add sensitive text notes, credentials, or confidential PDF and image documents. Sensitive payloads are encrypted prior to database storage.",
  },
  {
    title: "Appoint and map policies",
    description:
      "Register trusted nominees, verify their email addresses, and choose which assets and timing windows govern each succession rule.",
  },
  {
    title: "Automated continuity",
    description:
      "If prolonged inactivity passes both your owner grace period and nominee verification check, mapped assets are released to the designated recipient.",
  },
];

const Home = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [selectedStage, setSelectedStage] = useState(PROTOCOL_STAGES[0].id);

  const dashboardPath = user?.role === "ADMIN" ? "/admin/dashboard" : "/user/dashboard";
  const activeStage = PROTOCOL_STAGES.find((s) => s.id === selectedStage) || PROTOCOL_STAGES[0];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          <Link to="/" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-lg">
            <BrandMark subtitle="Digital custody" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-[var(--text-secondary)]">
            <a href="#protocol" className="hover:text-[var(--text-primary)] transition-colors">
              Protocol
            </a>
            <a href="#capabilities" className="hover:text-[var(--text-primary)] transition-colors">
              Capabilities
            </a>
            <a href="#lifecycle" className="hover:text-[var(--text-primary)] transition-colors">
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {isAuthenticated && user ? (
              <Link to={dashboardPath}>
                <Button size="sm">Open dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Create vault</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Split Hero + Protocol State Machine */}
        <section id="protocol" className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Editorial Statement */}
            <div className="lg:col-span-6 space-y-6 pt-1">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)] border-b border-[var(--border-strong)] pb-1.5">
                <Lock className="w-3.5 h-3.5 text-[var(--accent-primary-ink)]" />
                <span>AES-256-GCM custody &amp; automated succession</span>
              </div>

              <h1 className="font-display text-4xl sm:text-[44px] font-medium text-[var(--text-primary)] tracking-tight leading-[1.12] max-w-xl">
                Protect your critical digital legacy. Deliver it only when needed.
              </h1>

              <p className="text-base text-[var(--text-secondary)] max-w-lg leading-relaxed">
                LegacyVault safeguards sensitive credentials, recovery keys, and estate documents while you are active—and executes verified handover to appointed nominees if you become unreachable.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link to={isAuthenticated && user ? dashboardPath : "/register"}>
                  <Button size="lg" className="w-full sm:w-auto">
                    {isAuthenticated && user ? "Open your vault" : "Create your vault"}
                  </Button>
                </Link>
                {!isAuthenticated && (
                  <Link to="/login">
                    <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                      Sign in to existing vault
                    </Button>
                  </Link>
                )}
              </div>

              <div className="pt-1">
                <Link
                  to="/recover-release"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[var(--accent-primary-tint)] border border-[var(--accent-primary-border)] text-xs font-medium text-[var(--accent-primary-ink)] hover:opacity-90 transition-opacity"
                >
                  <span>Nominee lost a release email?</span>
                  <span className="font-semibold underline">Recover release link →</span>
                </Link>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[var(--text-secondary)]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--status-success)] shrink-0" />
                  <span>Encrypted at rest</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--status-success)] shrink-0" />
                  <span>Verified nominees</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--status-success)] shrink-0" />
                  <span>Two-stage grace check</span>
                </div>
              </div>
            </div>

            {/* Interactive Protocol Continuity Panel */}
            <div className="lg:col-span-6">
              <div
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div className="px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      Continuity verification sequence
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Select a stage to inspect how release safeguards operate
                    </p>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-seal)]">
                    Fail-safe protocol
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-subtle)]" role="tablist" aria-label="Succession stages">
                  {PROTOCOL_STAGES.map((stage, index) => {
                    const selected = stage.id === selectedStage;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSelectedStage(stage.id)}
                        className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer flex items-start gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)] ${
                          selected
                            ? "bg-[var(--accent-primary-tint)]"
                            : "hover:bg-[var(--bg-subtle)]/70"
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-6 h-6 rounded-md text-xs font-mono font-medium flex items-center justify-center shrink-0 border ${
                            selected
                              ? "bg-[var(--accent-primary)] text-white border-transparent"
                              : "bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border-subtle)]"
                          }`}
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[var(--text-primary)]">
                              {stage.label}
                            </span>
                            <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">
                              {stage.window}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                            {stage.summary}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="px-5 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono text-[var(--accent-primary-ink)]">
                      Stage behavior: {activeStage.status}
                    </span>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {activeStage.detail}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Ledger */}
        <section
          id="capabilities"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="max-w-xl mb-12">
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[var(--text-primary)] tracking-tight">
                Engineered for deliberate custody, not guesswork.
              </h2>
              <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                Every control is designed to keep sensitive information private today while ensuring appointed recipients are never locked out tomorrow.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[var(--border-subtle)]">
              {CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-6 sm:p-7 border-r border-b border-[var(--border-subtle)] flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Icon className="w-4.5 h-4.5 text-[var(--accent-primary-ink)] shrink-0" />
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </h3>
                      </div>
                      <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">
                        {item.spec}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-md">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Lifecycle Band */}
        <section id="lifecycle" className="border-t border-[var(--border-subtle)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[var(--text-primary)] tracking-tight">
                  From setup to verified continuity
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-xl">
                  Configure your vault once and maintain it naturally simply by signing in.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-[var(--border-subtle)]">
              {LIFECYCLE.map((step, idx) => (
                <div key={step.title} className="space-y-2.5">
                  <div className="text-xs font-mono text-[var(--accent-seal)]">
                    Phase {idx + 1}
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing Action */}
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
                Establish your continuity vault today.
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Create an account, encrypt your first confidential record, and appoint a verified nominee.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link to={isAuthenticated && user ? dashboardPath : "/register"}>
                <Button size="md">
                  {isAuthenticated && user ? "Go to dashboard" : "Create account"}
                </Button>
              </Link>
              {!isAuthenticated && (
                <Link to="/login">
                  <Button variant="secondary" size="md">
                    Sign in
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-5 px-4 sm:px-6 text-xs text-[var(--text-muted)]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} LegacyVault</span>
          <span>Encrypted Digital Asset Custody &amp; Succession</span>
        </div>
      </footer>
    </div>
  );
};

export default Home;
