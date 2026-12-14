import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import apiClient from "../../services/apiClient.js";
import Button from "../../components/common/Button.jsx";
import Spinner from "../../components/common/Spinner.jsx";
import ThemeToggle from "../../components/common/ThemeToggle.jsx";
import BrandMark from "../../components/common/BrandMark.jsx";

const respondRequests = new Map();

const VerifyRespond = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const type = searchParams.get("type");
  const choice = searchParams.get("choice");

  const shouldAutoSubmit = Boolean(token && (type === "owner" || (type === "nominee" && choice)));

  const [loading, setLoading] = useState(shouldAutoSubmit);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const submitResponse = useCallback(
    async (nomineeChoice) => {
      if (!token) {
        setErrorMessage("Missing secure token parameter.");
        return;
      }

      setLoading(true);
      setSuccessMessage("");
      setErrorMessage("");

      try {
        if (type === "owner") {
          const res = await apiClient.post("/verification/respond/owner", { token });
          setSuccessMessage(res.message || "Your availability has been confirmed successfully.");
        } else if (type === "nominee") {
          const finalChoice = nomineeChoice || choice;
          if (!finalChoice) {
            setErrorMessage("Please select a valid availability confirmation.");
            setLoading(false);
            return;
          }
          const res = await apiClient.post("/verification/respond/nominee", {
            token,
            choice: finalChoice,
          });
          setSuccessMessage(res.message || "The owner availability response has been recorded.");
        } else {
          setErrorMessage("Invalid verification request type.");
        }
      } catch (err) {
        setErrorMessage(
          err.message || "Verification response failed. The token may be expired or already used."
        );
      } finally {
        setLoading(false);
      }
    },
    [token, type, choice]
  );

  useEffect(() => {
    if (!shouldAutoSubmit) return;
    let active = true;

    const cacheKey = `${type}:${token}:${choice || ""}`;
    let request = respondRequests.get(cacheKey);
    if (!request) {
      if (type === "owner") {
        request = apiClient.post("/verification/respond/owner", { token });
      } else if (type === "nominee" && choice) {
        request = apiClient.post("/verification/respond/nominee", { token, choice });
      }
      if (request) {
        respondRequests.set(cacheKey, request);
      }
    }

    if (!request) return;

    request
      .then((res) => {
        if (!active) return;
        setSuccessMessage(
          res.message ||
            (type === "owner"
              ? "Your availability has been confirmed successfully."
              : "The owner availability response has been recorded.")
        );
      })
      .catch((err) => {
        if (!active) return;
        setErrorMessage(
          err.message || "Verification response failed. The token may be expired or already used."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [shouldAutoSubmit, token, type, choice]);

  const invalidLink = !token || (type !== "owner" && type !== "nominee");

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-between">
      {/* Header */}
      <header className="w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-sm px-4 sm:px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-lg">
            <BrandMark subtitle="Availability verification" />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          <div
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-8"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            {loading && (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-3">
                <Spinner size="lg" className="text-[var(--accent-primary)]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Validating security signature
                </h3>
                <p className="text-xs text-[var(--text-secondary)] max-w-xs leading-relaxed">
                  Recording your cryptographic response token.
                </p>
              </div>
            )}

            {!loading && successMessage && (
              <div className="text-center py-2 space-y-4">
                <div className="w-11 h-11 mx-auto rounded-xl bg-[var(--status-success-tint)] text-[var(--status-success)] border border-[var(--status-success-border)] flex items-center justify-center">
                  <CheckCircle2 className="w-5.5 h-5.5" />
                </div>
                <h3 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
                  Response confirmed
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed bg-[var(--bg-subtle)] p-4 border border-[var(--border-subtle)] rounded-xl text-left">
                  {successMessage}
                </p>
                <Link to="/login" className="block pt-1">
                  <Button className="w-full" size="md">
                    Go to vault portal
                  </Button>
                </Link>
              </div>
            )}

            {!loading && errorMessage && (
              <div className="text-center py-2 space-y-4">
                <div className="w-11 h-11 mx-auto rounded-xl bg-[var(--status-danger-tint)] text-[var(--status-danger)] border border-[var(--status-danger-border)] flex items-center justify-center">
                  <XCircle className="w-5.5 h-5.5" />
                </div>
                <h3 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
                  Verification error
                </h3>
                <p className="text-xs sm:text-sm text-[var(--status-danger)] leading-relaxed bg-[var(--status-danger-tint)] p-4 border border-[var(--status-danger-border)] rounded-xl text-left">
                  {errorMessage}
                </p>
                <Link to="/login" className="block pt-1">
                  <Button variant="secondary" className="w-full" size="md">
                    Return to sign in
                  </Button>
                </Link>
              </div>
            )}

            {!loading && !successMessage && !errorMessage && !invalidLink && type === "nominee" && !choice && (
              <div className="space-y-5">
                <div className="text-center">
                  <div className="w-11 h-11 mx-auto rounded-xl bg-[var(--status-warning-tint)] text-[var(--status-warning)] border border-[var(--status-warning-border)] flex items-center justify-center mb-3.5">
                    <AlertCircle className="w-5.5 h-5.5" />
                  </div>
                  <h3 className="font-display text-xl font-medium text-[var(--text-primary)] tracking-tight">
                    Confirm owner availability
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                    As part of the succession verification workflow, please confirm whether the vault owner is available.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 pt-1">
                  <Button
                    onClick={() => submitResponse("available")}
                    variant="success"
                    className="w-full justify-center"
                    size="md"
                  >
                    Yes, owner is available
                  </Button>
                  <Button
                    onClick={() => submitResponse("unavailable")}
                    variant="danger"
                    className="w-full justify-center"
                    size="md"
                  >
                    No, owner is not available
                  </Button>
                </div>
              </div>
            )}

            {!loading && !successMessage && !errorMessage && invalidLink && (
              <div className="text-center py-2 space-y-4">
                <div className="w-11 h-11 mx-auto rounded-xl bg-[var(--status-warning-tint)] text-[var(--status-warning)] border border-[var(--status-warning-border)] flex items-center justify-center">
                  <AlertCircle className="w-5.5 h-5.5" />
                </div>
                <h3 className="font-display text-xl font-medium text-[var(--text-primary)]">
                  Invalid verification link
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  This availability check link is missing required security parameters or has expired.
                </p>
                <Link to="/login" className="block pt-1">
                  <Button variant="secondary" className="w-full" size="md">
                    Return to sign in
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[var(--border-subtle)] py-4 px-4 sm:px-6 text-xs text-[var(--text-muted)]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} LegacyVault</span>
          <span>Authorized Succession &amp; Verification Service</span>
        </div>
      </footer>
    </div>
  );
};

export default VerifyRespond;
