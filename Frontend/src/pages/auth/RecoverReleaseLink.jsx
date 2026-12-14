import React, { useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../../services/apiClient.js";
import Input from "../../components/common/Input.jsx";
import Button from "../../components/common/Button.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import { Mail, CheckCircle2, ArrowLeft } from "lucide-react";

const RecoverReleaseLink = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const trimmed = email.trim();
    if (!trimmed || !/\S+@\S+\.\S+/.test(trimmed)) {
      setError("Please enter a valid nominee email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post("/verification/released/resend", { email: trimmed });
      setMessage(
        res.message ||
          "If released inheritance records exist for this email, a fresh access link has been sent."
      );
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Failed to process recovery request.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center flex flex-col items-center py-2">
        <div className="w-11 h-11 rounded-xl bg-[var(--status-success-tint)] text-[var(--status-success)] border border-[var(--status-success-border)] flex items-center justify-center mb-4">
          <CheckCircle2 className="w-5.5 h-5.5" />
        </div>
        <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
          Check your inbox
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mt-2 mb-6 leading-relaxed max-w-sm">
          {message}
        </p>
        <div className="w-full space-y-2.5">
          <Button
            type="button"
            variant="primary"
            className="w-full"
            size="md"
            onClick={() => {
              setSubmitted(false);
              setError("");
              setMessage("");
            }}
          >
            Re-enter email
          </Button>
          <Link to="/login" className="block w-full">
            <Button variant="secondary" className="w-full" size="md">
              Return to sign in
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
          Recover release link
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
          Enter your nominee email address to receive a fresh link to any released inheritance assets.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <AlertBanner tone="error">{error}</AlertBanner>}

        <Input
          label="Nominee email address"
          id="recover-email"
          type="email"
          icon={Mail}
          placeholder="nominee@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Button type="submit" loading={loading} className="w-full" size="md">
          Send release link
        </Button>

        <div className="pt-2 text-center border-t border-[var(--border-subtle)]">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to sign in</span>
          </Link>
        </div>
      </form>
    </div>
  );
};

export default RecoverReleaseLink;
