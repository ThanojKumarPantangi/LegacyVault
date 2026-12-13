import React, { useEffect, useState, useCallback } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Badge from "../../components/common/Badge.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import { TableSkeleton } from "../../components/common/Skeleton.jsx";
import { ShieldAlert, Calendar, User, CheckCircle2 } from "lucide-react";
import apiClient from "../../services/apiClient.js";

const AccessRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/access-requests");
      setRequests(response.data || []);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load access claims.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const response = await apiClient.get("/access-requests");
        if (!active) return;
        setRequests(response.data || []);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Failed to load access claims.");
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inheritance access requests"
        subtitle="Monitor verification claims, triggered succession workflows, and release history for your protected assets."
      />

      {loading ? (
        <TableSkeleton rows={4} />
      ) : error ? (
        <ErrorState
          title="Unable to load access claims"
          message={error}
          onRetry={loadRequests}
        />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No access requests logged"
          description="Your vault remains locked and secure. No nominee claims have been initiated or released."
          icon={ShieldAlert}
        />
      ) : (
        <div
          className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[var(--status-warning-tint)] border border-[var(--status-warning-border)] flex items-center justify-center text-[var(--status-warning)] shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Verification access log
                </h2>
                <p className="text-xs text-[var(--text-muted)] truncate">
                  Record of nominee claim activity and release outcomes.
                </p>
              </div>
            </div>
            <span className="text-xs font-mono tabular-nums px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)] shrink-0">
              {requests.length} {requests.length === 1 ? "record" : "records"}
            </span>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {requests.map((req) => (
              <div
                key={req._id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-[var(--bg-subtle)]/50 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {req.assetId?.title || "Unknown asset"}
                    </span>
                    <Badge status={req.status} dot>
                      {req.status}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span>
                        Nominee:{" "}
                        <strong className="font-medium text-[var(--text-primary)]">
                          {req.nomineeId?.name || "Revoked link"}
                        </strong>
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[11px] text-[var(--text-muted)]">
                      <Calendar className="w-3.5 h-3.5" />
                      Claimed{" "}
                      {new Date(req.requestedAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                {req.releasedAt && (
                  <div className="text-xs font-medium text-[var(--status-success)] inline-flex items-center gap-1.5 self-start sm:self-auto bg-[var(--status-success-tint)] px-3 py-1.5 rounded-lg border border-[var(--status-success-border)] font-mono tabular-nums shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Released{" "}
                      {new Date(req.releasedAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessRequests;
