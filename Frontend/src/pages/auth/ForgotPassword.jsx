import React, { useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../../services/apiClient.js";
import Input from "../../components/common/Input.jsx";
import Button from "../../components/common/Button.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import { Mail, CheckCircle2, ArrowLeft } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await apiClient.post("/auth/forgot-password", { email });
      setSuccess(true);
      setMessage(response.message || "If an account exists, a password reset link has been sent.");
    } catch (err) {
      setError(err.message || "Failed to process request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
          Reset your password
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Enter your registered email address to receive a recovery link.
        </p>
      </div>

      {!success ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <AlertBanner tone="error">{error}</AlertBanner>}

          <Input
            label="Account email address"
            id="email"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button type="submit" loading={loading} className="w-full mt-1" size="md">
            Send reset link
          </Button>
        </form>
      ) : (
        <div className="text-center flex flex-col items-center py-2">
          <div className="w-11 h-11 rounded-xl bg-[var(--status-success-tint)] text-[var(--status-success)] border border-[var(--status-success-border)] flex items-center justify-center mb-4">
            <CheckCircle2 className="w-5.5 h-5.5" />
          </div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Reset link sent</h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 mb-4 leading-relaxed max-w-sm">
            {message}
          </p>
        </div>
      )}

      <div className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Return to sign in
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
