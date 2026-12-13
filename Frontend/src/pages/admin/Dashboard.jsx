import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAdminStats, simulateInactivity } from "../../features/admin/adminSlice.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Input from "../../components/common/Input.jsx";
import Select from "../../components/common/Select.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import { SkeletonBlock } from "../../components/common/Skeleton.jsx";
import {
  ShieldCheck,
  Users,
  FolderLock,
  BookOpen,
  AlertTriangle,
  Play,
  Link2,
  Clock,
} from "lucide-react";

const Dashboard = () => {
  const dispatch = useDispatch();
  const { stats, loading, error } = useSelector((state) => state.admin);

  const [email, setEmail] = useState("");
  const [inactivityDays, setInactivityDays] = useState(1);
  const [simLoading, setSimLoading] = useState(false);
  const [simMessage, setSimMessage] = useState("");
  const [simError, setSimError] = useState("");
  const [simulationStage, setSimulationStage] = useState("OWNER_INACTIVITY");

  useEffect(() => {
    dispatch(fetchAdminStats());
  }, [dispatch]);

  const handleSimulate = async (e) => {
    e.preventDefault();
    setSimMessage("");
    setSimError("");

    if (!email) {
      setSimError("User email is required.");
      return;
    }

    setSimLoading(true);

    const result = await dispatch(
      simulateInactivity({
        simulationStage,
        email,
        inactivityDays,
      })
    );

    setSimLoading(false);

    if (simulateInactivity.fulfilled.match(result)) {
      setSimMessage(
        result.payload.message || "Simulation stage executed successfully."
      );
      dispatch(fetchAdminStats());
    } else {
      setSimError(result.payload || "Failed to execute simulation stage.");
    }
  };

  const statCards = stats
    ? [
        { name: "Registered users", value: stats.usersCount, icon: Users },
        { name: "Deposited assets", value: stats.assetsCount, icon: FolderLock },
        { name: "Nominee links", value: stats.nomineesCount, icon: Link2 },
        { name: "Inheritance policies", value: stats.policiesCount, icon: BookOpen },
        { name: "Pending claims", value: stats.pendingRequestsCount, icon: AlertTriangle },
        { name: "Verification cases", value: stats.verificationCasesCount, icon: ShieldCheck },
      ]
    : [];

  const simulationOptions = [
    { value: "OWNER_INACTIVITY", label: "Stage 1: Owner inactivity exceeded" },
    { value: "OWNER_RESPONSE_TIMEOUT", label: "Stage 2: Owner response deadline elapsed" },
    { value: "NOMINEE_RESPONSE_TIMEOUT", label: "Stage 3: Nominee confirmation elapsed" },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        title="Admin control center"
        subtitle="Platform telemetry, succession oversight, and controlled inactivity workflow simulation."
      />

      {loading && !stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-3"
            >
              <SkeletonBlock className="h-3.5 w-28" />
              <SkeletonBlock className="h-8 w-16" />
            </div>
          ))}
        </div>
      ) : error && !stats ? (
        <ErrorState
          title="Unable to load platform telemetry"
          message={error}
          onRetry={() => dispatch(fetchAdminStats())}
        />
      ) : (
        <>
          {/* Telemetry Matrix */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:gap-px sm:bg-[var(--border-subtle)]"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.name}
                  className="bg-[var(--bg-surface)] p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-[var(--text-secondary)]">
                      {card.name}
                    </p>
                    <p className="text-3xl font-semibold text-[var(--text-primary)] mt-1.5 font-mono tabular-nums">
                      {card.value}
                    </p>
                  </div>
                  <Icon className="w-4.5 h-4.5 text-[var(--accent-seal)] shrink-0 mt-0.5" />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Simulator Form */}
            <section
              className="lg:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-6"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex items-center gap-3 pb-4 mb-5 border-b border-[var(--border-subtle)]">
                <div className="w-9 h-9 rounded-lg bg-[var(--accent-seal-tint)] border border-[var(--accent-seal-border)] text-[var(--accent-seal)] flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Inheritance workflow simulator
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Advance time-delay verification stages in a controlled environment.
                  </p>
                </div>
              </div>

              {simMessage && (
                <AlertBanner tone="success" className="mb-4">
                  {simMessage}
                </AlertBanner>
              )}

              {simError && (
                <AlertBanner tone="error" className="mb-4">
                  {simError}
                </AlertBanner>
              )}

              <form onSubmit={handleSimulate} className="space-y-4">
                <Select
                  label="Workflow simulation stage"
                  id="simulationStage"
                  value={simulationStage}
                  onChange={(e) => setSimulationStage(e.target.value)}
                  options={simulationOptions}
                  placeholder=""
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <Input
                      label={
                        simulationStage === "NOMINEE_RESPONSE_TIMEOUT"
                          ? "Nominee target email"
                          : "Asset owner email"
                      }
                      id="simEmail"
                      type="email"
                      placeholder={
                        simulationStage === "NOMINEE_RESPONSE_TIMEOUT"
                          ? "nominee@example.com"
                          : "owner@example.com"
                      }
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Input
                      label={
                        simulationStage === "OWNER_INACTIVITY"
                          ? "Elapsed inactivity (days)"
                          : "Timeout offset (days)"
                      }
                      id="simDays"
                      type="number"
                      min="1"
                      placeholder="1"
                      value={inactivityDays}
                      onChange={(e) => setInactivityDays(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    loading={simLoading}
                    variant="primary"
                    icon={Play}
                    className="w-full sm:w-auto"
                  >
                    Simulate stage
                  </Button>
                </div>
              </form>
            </section>

            {/* Stage Reference */}
            <aside
              className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-4"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[var(--accent-seal)] shrink-0" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Stage progression mechanics
                </h2>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-lg overflow-hidden text-xs">
                <div className="p-3.5 bg-[var(--bg-subtle)]/50 space-y-1">
                  <p className="font-semibold text-[var(--text-primary)]">
                    Stage 1: Owner inactivity
                  </p>
                  <p className="text-[var(--text-secondary)] leading-relaxed">
                    Backdates the owner&apos;s{" "}
                    <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-primary-ink)]">
                      lastActiveAt
                    </code>{" "}
                    timestamp to trigger initial owner verification outreach.
                  </p>
                </div>

                <div className="p-3.5 bg-[var(--bg-subtle)]/50 space-y-1">
                  <p className="font-semibold text-[var(--text-primary)]">
                    Stage 2: Owner timeout
                  </p>
                  <p className="text-[var(--text-secondary)] leading-relaxed">
                    Expires{" "}
                    <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--status-warning)]">
                      ownerResponseDeadline
                    </code>{" "}
                    to initiate nominee identity verification.
                  </p>
                </div>

                <div className="p-3.5 bg-[var(--bg-subtle)]/50 space-y-1">
                  <p className="font-semibold text-[var(--text-primary)]">
                    Stage 3: Nominee timeout
                  </p>
                  <p className="text-[var(--text-secondary)] leading-relaxed">
                    Expires{" "}
                    <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--status-success)]">
                      nomineeResponseDeadline
                    </code>{" "}
                    to authorize automated asset release.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
