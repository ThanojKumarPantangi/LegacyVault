import React, { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import apiClient from "../../services/apiClient.js";
import Input from "../../components/common/Input.jsx";
import Button from "../../components/common/Button.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import { CheckCircle2, Lock, ArrowLeft } from "lucide-react";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError("Reset token is missing from the link.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await apiClient.post("/auth/reset-password", {
        token,
        newPassword,
      });
      setSuccess(true);
      setMessage(response.message || "Password has been reset successfully.");
    } catch (err) {
      setError(err.message || "Failed to reset password. Link may be invalid or expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
          Set new password
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Choose a replacement password for your LegacyVault account.
        </p>
      </div>

      {!success ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <AlertBanner tone="error">{error}</AlertBanner>}

          <Input
            label="New master password"
            id="newPassword"
            type="password"
            icon={Lock}
            placeholder="At least 6 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <Input
            label="Confirm new password"
            id="confirmPassword"
            type="password"
            icon={Lock}
            placeholder="Repeat password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <Button type="submit" loading={loading} className="w-full mt-1" size="md">
            Save new password
          </Button>
        </form>
      ) : (
        <div className="text-center flex flex-col items-center py-2">
          <div className="w-11 h-11 rounded-xl bg-[var(--status-success-tint)] text-[var(--status-success)] border border-[var(--status-success-border)] flex items-center justify-center mb-4">
            <CheckCircle2 className="w-5.5 h-5.5" />
          </div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Password updated</h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 mb-6 leading-relaxed max-w-sm">
            {message}
          </p>
          <Link to="/login" className="w-full">
            <Button className="w-full" size="md">
              Sign in with new password
            </Button>
          </Link>
        </div>
      )}

      <div className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to sign in
        </Link>
      </div>
    </div>
  );
};

export default ResetPassword;
