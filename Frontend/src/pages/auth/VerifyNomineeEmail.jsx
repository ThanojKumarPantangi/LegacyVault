import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import apiClient from "../../services/apiClient.js";
import { CheckCircle2, XCircle } from "lucide-react";
import Button from "../../components/common/Button.jsx";
import Spinner from "../../components/common/Spinner.jsx";

const verifyNomineeRequests = new Map();

const VerifyNomineeEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState(() => (token ? "loading" : "error"));
  const [message, setMessage] = useState(() =>
    token ? "" : "Verification token is missing from the link."
  );

  useEffect(() => {
    if (!token) return;
    let active = true;

    let request = verifyNomineeRequests.get(token);
    if (!request) {
      request = apiClient.post("/nominees/verify-email", { token });
      verifyNomineeRequests.set(token, request);
    }

    request
      .then((response) => {
        if (!active) return;
        setStatus("success");
        setMessage(response.message || "Nominee email verified successfully.");
      })
      .catch((err) => {
        if (!active) return;
        setStatus("error");
        setMessage(err.message || "Invalid or expired verification link.");
      });

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="flex flex-col items-center text-center py-2">
      {status === "loading" && (
        <div className="py-6 flex flex-col items-center">
          <Spinner size="lg" className="text-[var(--accent-primary)] mb-4" />
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Verifying nominee link
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1.5 max-w-xs leading-relaxed">
            Confirming your appointment as a trusted nominee.
          </p>
        </div>
      )}

      {status === "success" && (
        <>
          <div className="w-11 h-11 rounded-xl bg-[var(--status-success-tint)] text-[var(--status-success)] border border-[var(--status-success-border)] flex items-center justify-center mb-4">
            <CheckCircle2 className="w-5.5 h-5.5" />
          </div>
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
            Nominee confirmed
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 mb-4 leading-relaxed max-w-sm">
            {message}
          </p>
          <div className="p-3.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-lg text-left text-xs text-[var(--text-secondary)] mb-6 leading-relaxed">
            If you already hold a LegacyVault account with this email, released inheritances appear after sign in. Otherwise, register using this email address when needed.
          </div>
          <Link to="/login" className="w-full">
            <Button className="w-full" size="md">
              Continue to sign in
            </Button>
          </Link>
        </>
      )}

      {status === "error" && (
        <>
          <div className="w-11 h-11 rounded-xl bg-[var(--status-danger-tint)] text-[var(--status-danger)] border border-[var(--status-danger-border)] flex items-center justify-center mb-4">
            <XCircle className="w-5.5 h-5.5" />
          </div>
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
            Verification link expired
          </h2>
          <p className="text-xs sm:text-sm text-[var(--status-danger)] mt-2 mb-6 leading-relaxed max-w-sm">
            {message}
          </p>
          <Link to="/login" className="w-full">
            <Button variant="secondary" className="w-full" size="md">
              Return to sign in
            </Button>
          </Link>
        </>
      )}
    </div>
  );
};

export default VerifyNomineeEmail;
