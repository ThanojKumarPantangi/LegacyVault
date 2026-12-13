import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchAssets } from "../../features/assets/assetSlice.js";
import { fetchNominees } from "../../features/nominees/nomineeSlice.js";
import { fetchPolicies } from "../../features/policies/policySlice.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Badge from "../../components/common/Badge.jsx";
import {
  FolderLock,
  Users,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Circle,
  Activity,
  Plus,
} from "lucide-react";

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const assets = useSelector((state) => state.assets.items) || [];
  const nominees = useSelector((state) => state.nominees.items) || [];
  const policies = useSelector((state) => state.policies.items) || [];

  useEffect(() => {
    dispatch(fetchAssets());
    dispatch(fetchNominees());
    dispatch(fetchPolicies());
  }, [dispatch]);

  const stats = [
    {
      name: "Confidential assets",
      value: assets.length,
      icon: FolderLock,
      link: "/user/assets",
      actionLabel: "Manage vault assets",
    },
    {
      name: "Trusted nominees",
      value: nominees.length,
      icon: Users,
      link: "/user/nominees",
      actionLabel: "Manage nominees",
    },
    {
      name: "Active policies",
      value: policies.length,
      icon: BookOpen,
      link: "/user/policies",
      actionLabel: "Review policies",
    },
  ];

  const steps = [
    {
      title: "Deposit confidential assets",
      desc: "Encrypt credentials, recovery keys, or private deeds.",
      done: assets.length > 0,
      link: "/user/assets",
    },
    {
      title: "Appoint trusted nominees",
      desc: "Register recipients and verify their email addresses.",
      done: nominees.length > 0,
      link: "/user/nominees",
    },
    {
      title: "Establish an inheritance policy",
      desc: "Set inactivity thresholds, grace periods, and asset scope.",
      done: policies.length > 0,
      link: "/user/policies",
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;

  return (
    <div className="space-y-7">
      <PageHeader
        title={`Welcome back, ${user?.name || "Vault Owner"}`}
        subtitle="Manage your encrypted records, appointed nominees, and continuity rules."
        action={
          <Link to="/user/assets">
            <Button icon={Plus} size="md">
              New asset
            </Button>
          </Link>
        }
      />

      {/* Unified Telemetry Strip */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] overflow-hidden"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.name}
              to={stat.link}
              className="p-5 hover:bg-[var(--bg-subtle)]/60 transition-colors flex flex-col justify-between gap-4 group focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                    {stat.name}
                  </p>
                  <p className="text-3xl font-semibold text-[var(--text-primary)] mt-1.5 font-mono tabular-nums">
                    {stat.value}
                  </p>
                </div>
                <Icon className="w-4.5 h-4.5 text-[var(--accent-primary-ink)] shrink-0 mt-0.5" />
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] group-hover:text-[var(--accent-primary-ink)] transition-colors">
                <span>{stat.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Protocol Status & Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Security Status */}
        <section
          className="lg:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-6 flex flex-col justify-between gap-6"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[var(--status-success-tint)] border border-[var(--status-success-border)] text-[var(--status-success)] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Inactivity protocol armed
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Dead-man&apos;s switch custody monitor
                  </p>
                </div>
              </div>
              <Badge status="active" dot>
                Heartbeat active
              </Badge>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Your vault assets remain encrypted with AES-256-GCM while you are active. If account silence exceeds a policy threshold, LegacyVault performs an owner availability check before inviting your verified nominee into the succession workflow.
            </p>

            <div className="p-4 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Calendar className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                <span>
                  Last recorded activity:{" "}
                  <strong className="text-[var(--text-primary)] font-mono tabular-nums">
                    {user?.lastActiveAt
                      ? new Date(user.lastActiveAt).toLocaleString()
                      : "Just now"}
                  </strong>
                </span>
              </div>
              <Link
                to="/user/profile"
                className="text-xs font-medium text-[var(--accent-primary-ink)] hover:underline inline-flex items-center gap-1.5 shrink-0"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Send pulse signal</span>
              </Link>
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>Routine sign-ins automatically refresh your active timestamp.</span>
            <Link
              to="/user/profile"
              className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary-ink)] inline-flex items-center gap-1 transition-colors"
            >
              <span>Security &amp; profile</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* Succession Checklist */}
        <section
          className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-6 flex flex-col justify-between gap-5"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Succession readiness
              </h2>
              <span className="text-xs font-mono tabular-nums px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                {completedCount} / 3 complete
              </span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden mb-5">
              <div
                className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                style={{ width: `${(completedCount / 3) * 100}%` }}
              />
            </div>

            <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-lg overflow-hidden">
              {steps.map((step) => (
                <Link
                  key={step.title}
                  to={step.link}
                  className="p-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/70 transition-colors flex items-start gap-3 group"
                >
                  {step.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--status-success)] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                      {step.title}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 transition-transform shrink-0 mt-0.5" />
                </Link>
              ))}
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)]">
            Complete all three steps to activate automated continuity coverage.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
