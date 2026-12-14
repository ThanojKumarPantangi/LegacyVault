import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAuditLogs } from "../../features/admin/adminSlice.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import Badge from "../../components/common/Badge.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import { TableSkeleton } from "../../components/common/Skeleton.jsx";
import { Shield, User, Globe, Calendar, FileText } from "lucide-react";

const ACTION_OPTIONS = [
  { value: "ALL", label: "All Actions" },
  { value: "LOGIN", label: "Login" },
  { value: "LOGOUT", label: "Logout" },
  { value: "PULSE_SIGNAL_SENT", label: "Pulse Signal Sent" },
  { value: "PROFILE_UPDATED", label: "Profile Updated" },
  { value: "PASSWORD_CHANGED", label: "Password Changed" },
  { value: "ASSET_CREATED", label: "Asset Created" },
  { value: "ASSET_VIEWED", label: "Asset Viewed" },
  { value: "ASSET_UPDATED", label: "Asset Updated" },
  { value: "ASSET_DELETED", label: "Asset Deleted" },
  { value: "ASSET_DOWNLOADED", label: "Asset Downloaded" },
  { value: "NOMINEE_VERIFICATION_SENT", label: "Nominee Verification Sent" },
  { value: "NOMINEE_EMAIL_VERIFIED", label: "Nominee Email Verified" },
  { value: "NOMINEE_UPDATED", label: "Nominee Updated" },
  { value: "NOMINEE_REMOVED", label: "Nominee Removed" },
  { value: "POLICY_CREATED", label: "Policy Created" },
  { value: "POLICY_UPDATED", label: "Policy Updated" },
  { value: "POLICY_DELETED", label: "Policy Deleted" },
  { value: "ASSET_RELEASED", label: "Asset Released" },
];

const ROLE_OPTIONS = [
  { value: "ALL", label: "All Roles" },
  { value: "ADMIN", label: "Admin" },
  { value: "USER", label: "User" },
];

const AuditLogs = () => {
  const dispatch = useDispatch();
  const { auditLogs = [], auditLogsPagination, loading, error } = useSelector((state) => state.admin);
  const [actionFilter, setActionFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(
      fetchAuditLogs({
        page,
        limit: 20,
        action: actionFilter,
        role: roleFilter,
      })
    );
  }, [dispatch, page, actionFilter, roleFilter]);

  const getActionBadgeStatus = (action) => {
    if (action.includes("CREATED") || action.includes("ADDED")) return "active";
    if (action.includes("DELETED") || action.includes("REMOVED") || action.includes("REJECTED"))
      return "failed";
    if (action.includes("APPROVED") || action.includes("RELEASED")) return "approved";
    if (action.includes("REQUESTED") || action.includes("STARTED")) return "admin_review";
    return "default";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security audit logs"
        subtitle="Event ledger recording authentication attempts, cryptographic asset actions, and succession decisions."
      />

      {/* Filters */}
      <div
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <div className="w-full sm:w-64">
          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by action"
            className="w-full px-3 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] cursor-pointer"
          >
            {ACTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="w-full sm:w-44">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by role"
            className="w-full px-3 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] cursor-pointer"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && auditLogs.length === 0 ? (
        <TableSkeleton rows={6} />
      ) : error && auditLogs.length === 0 ? (
        <ErrorState
          title="Unable to load audit logs"
          message={error}
          onRetry={() => dispatch(fetchAuditLogs())}
        />
      ) : auditLogs.length === 0 ? (
        <EmptyState
          title="No audit records"
          description="Security events are recorded automatically as authentication and vault operations occur."
          icon={FileText}
        />
      ) : (
        <div
          className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2">
              <Shield className="w-4 h-4 text-[var(--accent-seal)]" />
              <span>Event ledger</span>
            </h2>
            <span className="text-xs font-mono tabular-nums px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
              {auditLogsPagination?.total ?? auditLogs.length} {(auditLogsPagination?.total ?? auditLogs.length) === 1 ? "event" : "events"}
            </span>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-[var(--border-subtle)] md:hidden">
            {auditLogs.map((log) => (
              <div key={log._id} className="p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge status={getActionBadgeStatus(log.action)} dot>
                    {log.action.replace(/_/g, " ")}
                  </Badge>
                  <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="text-xs text-[var(--text-secondary)] space-y-1">
                  <p>
                    Actor:{" "}
                    <strong className="text-[var(--text-primary)] font-medium">
                      {log.actorId ? `${log.actorId.name} (${log.actorId.email})` : "System engine"}
                    </strong>
                  </p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    {log.resourceType} · {log.resourceId || "N/A"} · {log.ipAddress || "127.0.0.1"}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)]">
                  <th className="px-6 py-3">Security event</th>
                  <th className="px-6 py-3">Actor</th>
                  <th className="px-6 py-3">Target resource</th>
                  <th className="px-6 py-3">Origin / client</th>
                  <th className="px-6 py-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {auditLogs.map((log) => (
                  <tr
                    key={log._id}
                    className="hover:bg-[var(--bg-subtle)]/50 transition-colors"
                  >
                    <td className="px-6 py-3.5">
                      <Badge status={getActionBadgeStatus(log.action)} dot>
                        {log.action.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5">
                      {log.actorId ? (
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] shrink-0">
                            <User className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[var(--text-primary)] text-xs truncate">
                              {log.actorId.name}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              {log.actorId.email} · {log.actorId.role}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <Badge status="default">System engine</Badge>
                      )}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="font-medium text-[var(--text-primary)] text-xs">
                        {log.resourceType}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] font-mono mt-0.5 truncate max-w-[150px]">
                        {log.resourceId || "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                        <Globe className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                        <span className="font-mono">{log.ipAddress || "127.0.0.1"}</span>
                      </div>
                      <div
                        className="text-[11px] text-[var(--text-muted)] truncate max-w-[170px] mt-0.5"
                        title={log.userAgent}
                      >
                        {log.userAgent || "Unknown client"}
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs text-[var(--text-muted)] font-mono tabular-nums">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            pagination={auditLogsPagination}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
