import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  sendPulseSignal,
  updateProfileName,
  changeAccountPassword,
} from "../../features/auth/authSlice.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Input from "../../components/common/Input.jsx";
import Badge from "../../components/common/Badge.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import ModalErrorBanner from "../../components/common/ModalErrorBanner.jsx";
import {
  User,
  Activity,
  Mail,
  Calendar,
  HeartPulse,
  Lock,
  KeyRound,
} from "lucide-react";

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [pulseMessage, setPulseMessage] = useState("");
  const [pulseError, setPulseError] = useState(null);
  const [pulseLoading, setPulseLoading] = useState(false);

  const [nameDraft, setNameDraft] = useState(null);
  const displayName = nameDraft ?? user?.name ?? "";
  const [nameLoading, setNameLoading] = useState(false);
  const [nameError, setNameError] = useState(null);
  const [nameSuccess, setNameSuccess] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const handleUpdateName = async (e) => {
    e.preventDefault();
    setNameError(null);
    setNameSuccess("");

    const trimmed = displayName.trim();
    if (!trimmed) {
      setNameError("Display name is required.");
      return;
    }

    setNameLoading(true);
    const result = await dispatch(updateProfileName({ name: trimmed }));
    setNameLoading(false);

    if (updateProfileName.fulfilled.match(result)) {
      setNameDraft(null);
      setNameSuccess("Display name updated.");
      setTimeout(() => setNameSuccess(""), 4500);
    } else {
      setNameError(result.payload || "Failed to update display name.");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("All password fields are required.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordLoading(true);
    const result = await dispatch(
      changeAccountPassword({ currentPassword, newPassword })
    );
    setPasswordLoading(false);

    if (changeAccountPassword.fulfilled.match(result)) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Master password updated.");
      setTimeout(() => setPasswordSuccess(""), 4500);
    } else {
      setPasswordError(result.payload || "Failed to update password.");
    }
  };

  const handleTriggerPulse = async () => {
    setPulseMessage("");
    setPulseError(null);
    setPulseLoading(true);
    const result = await dispatch(sendPulseSignal());
    setPulseLoading(false);

    if (sendPulseSignal.fulfilled.match(result)) {
      setPulseMessage(
        result.payload?.message || "Pulse signal recorded. Your inactivity countdown has been reset."
      );
      setTimeout(() => setPulseMessage(""), 4500);
    } else {
      setPulseError(result.payload || "Failed to send pulse signal.");
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security & account profile"
        subtitle="Review your identity record, refresh your inactivity pulse, and manage account credentials."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Identity + Pulse Monitor */}
        <div className="lg:col-span-5 space-y-6">
          {/* Identity Card */}
          <section
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-center gap-4 pb-5 border-b border-[var(--border-subtle)]">
              <div className="w-12 h-12 rounded-xl bg-[var(--accent-primary-tint)] border border-[var(--accent-primary-border)] text-[var(--accent-primary-ink)] flex items-center justify-center font-semibold text-base shrink-0">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[var(--text-primary)] truncate">
                  {user?.name}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <Badge status="released">{user?.role || "USER"}</Badge>
                  <Badge status="active" dot>
                    Protected
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-start justify-between gap-3">
                <span className="text-[var(--text-muted)] inline-flex items-center gap-1.5 shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                  Email
                </span>
                <span className="font-medium text-[var(--text-primary)] text-right break-all">
                  {user?.email}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)] inline-flex items-center gap-1.5 shrink-0">
                  <Calendar className="w-3.5 h-3.5" />
                  Member since
                </span>
                <span className="font-medium text-[var(--text-primary)] font-mono tabular-nums text-right">
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : "N/A"}
                </span>
              </div>
            </div>
          </section>

          {/* Inactivity Pulse Monitor */}
          <section
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-4"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[var(--accent-seal-tint)] border border-[var(--accent-seal-border)] text-[var(--accent-seal)] flex items-center justify-center shrink-0">
                  <HeartPulse className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Inactivity pulse monitor
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Continuity verification timer
                  </p>
                </div>
              </div>
              <Badge status="active" dot>
                Armed
              </Badge>
            </div>

            <div className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
              <span className="text-[var(--text-secondary)]">Last heartbeat</span>
              <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                {user?.lastActiveAt
                  ? new Date(user.lastActiveAt).toLocaleString()
                  : "N/A"}
              </span>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Signing in, updating vault deposits, or sending a manual pulse signal resets your inactivity timer and halts active release checks.
            </p>

            <ModalErrorBanner error={pulseError} />

            {pulseMessage && <AlertBanner tone="success">{pulseMessage}</AlertBanner>}

            <Button
              onClick={handleTriggerPulse}
              loading={pulseLoading}
              variant="primary"
              icon={Activity}
              className="w-full"
            >
              Send pulse signal now
            </Button>
          </section>
        </div>

        {/* Right Column: Account Credentials */}
        <div className="lg:col-span-7 space-y-6">
          {/* Display Name */}
          <section
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-4"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-center gap-3 pb-4 border-b border-[var(--border-subtle)]">
              <div className="w-9 h-9 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--accent-primary-ink)] flex items-center justify-center shrink-0">
                <User className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Display name
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Shown on your vault workspace and nominee notifications.
                </p>
              </div>
            </div>

            <ModalErrorBanner error={nameError} />
            {nameSuccess && <AlertBanner tone="success">{nameSuccess}</AlertBanner>}

            <form onSubmit={handleUpdateName} className="space-y-4">
              <Input
                label="Full name"
                id="profile-name"
                type="text"
                icon={User}
                placeholder="Enter your full name"
                value={displayName}
                onChange={(e) => setNameDraft(e.target.value)}
                required
              />
              <div className="flex justify-end">
                <Button type="submit" loading={nameLoading} variant="primary">
                  Save name
                </Button>
              </div>
            </form>
          </section>

          {/* Change Password */}
          <section
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-4"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-center gap-3 pb-4 border-b border-[var(--border-subtle)]">
              <div className="w-9 h-9 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--accent-primary-ink)] flex items-center justify-center shrink-0">
                <KeyRound className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Change password
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Update your vault password after verifying your current credentials.
                </p>
              </div>
            </div>

            <ModalErrorBanner error={passwordError} />
            {passwordSuccess && <AlertBanner tone="success">{passwordSuccess}</AlertBanner>}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                label="Current password"
                id="current-password"
                type="password"
                icon={Lock}
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="New password"
                  id="new-password"
                  type="password"
                  icon={Lock}
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <Input
                  label="Confirm new password"
                  id="confirm-password"
                  type="password"
                  icon={Lock}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" loading={passwordLoading} variant="primary">
                  Update password
                </Button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Profile;
