import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAccessRequests, resendAdminReleaseLink } from "../../features/admin/adminSlice.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import Badge from "../../components/common/Badge.jsx";
import Button from "../../components/common/Button.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import { TableSkeleton } from "../../components/common/Skeleton.jsx";
import { ShieldAlert, FolderLock, Calendar, CheckCircle2, Send } from "lucide-react";

const AccessClaims = () => {
  const dispatch = useDispatch();
  const { requests = [], requestsPagination, loading, error } = useSelector((state) => state.admin);
  const [page, setPage] = useState(1);
  const [resendTarget, setResendTarget] = useState(null);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendError, setResendError] = useState(null);
  const [resendSuccess, setResendSuccess] = useState("");

  useEffect(() => {
    dispatch(fetchAccessRequests({ page, limit: 15 }));
  }, [dispatch, page]);

  const handleResendConfirm = async () => {
    if (!resendTarget) return;
    setResendError(null);
    setResendSuccess("");
    setResendLoading(true);
    const result = await dispatch(resendAdminReleaseLink(resendTarget._id));
    setResendLoading(false);

    if (resendAdminReleaseLink.fulfilled.match(result)) {
      setResendSuccess(
        result.payload?.message || `Release link resent to ${resendTarget.nomineeId?.email}.`
      );
      setResendTarget(null);
      setTimeout(() => setResendSuccess(""), 5000);
    } else {
      setResendError(result.payload || "Failed to resend release link.");
    }
  };

  const formatDate = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform released assets"
        subtitle="Monitor automated inheritance releases and authorized nominee deliveries across all vault accounts."
      />

      {error && requests.length > 0 && <AlertBanner tone="error">{error}</AlertBanner>}

      {resendSuccess && <AlertBanner tone="success">{resendSuccess}</AlertBanner>}

      {loading && requests.length === 0 ? (
        <TableSkeleton rows={5} />
      ) : error && requests.length === 0 ? (
        <ErrorState
          title="Unable to load access claims"
          message={error}
          onRetry={() => dispatch(fetchAccessRequests())}
        />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No released assets logged"
          description="No automated asset releases have been triggered across the platform yet."
          icon={ShieldAlert}
        />
      ) : (
        <div
          className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[var(--accent-seal)]" />
              <span>Automated release &amp; claim log</span>
            </h2>
            <span className="text-xs font-mono tabular-nums px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
              {requestsPagination?.total ?? requests.length} {(requestsPagination?.total ?? requests.length) === 1 ? "record" : "records"}
            </span>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-[var(--border-subtle)] md:hidden">
            {requests.map((req) => (
              <div key={req._id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {req.assetId?.title || "Unknown asset"}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {req.assetId?.category?.replace(/_/g, " ") || "Protected asset"}
                    </p>
                  </div>
                  <Badge status={req.status} dot>
                    {req.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                  <div>
                    <span className="text-[var(--text-muted)] block">Owner</span>
                    <span className="font-medium text-[var(--text-primary)] block truncate">
                      {req.ownerId?.name || "Unknown owner"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)] block">Nominee</span>
                    <span className="font-medium text-[var(--text-primary)] block truncate">
                      {req.nomineeId?.name || "Revoked nominee"}
                    </span>
                    {req.nomineeId?.email && (
                      <span className="text-[11px] text-[var(--text-secondary)] block truncate">
                        {req.nomineeId.email}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] font-mono tabular-nums pt-1">
                  <span>Claimed {formatDate(req.requestedAt)}</span>
                  {req.releasedAt && (
                    <span className="text-[var(--status-success)]">
                      Released {formatDate(req.releasedAt)}
                    </span>
                  )}
                </div>

                {req.nomineeId?.email && (
                  <div className="pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={Send}
                      onClick={() => {
                        setResendError(null);
                        setResendTarget(req);
                      }}
                    >
                      Resend Release Link
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)]">
                  <th className="px-6 py-3">Asset owner</th>
                  <th className="px-6 py-3">Nominee</th>
                  <th className="px-6 py-3">Designated asset</th>
                  <th className="px-6 py-3">Timeline</th>
                  <th className="px-6 py-3 text-right">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {requests.map((req) => (
                  <tr
                    key={req._id}
                    className="hover:bg-[var(--bg-subtle)]/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[var(--text-primary)]">
                        {req.ownerId?.name || "Unknown owner"}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {req.ownerId?.email || "—"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-[var(--text-primary)]">
                          {req.nomineeId?.name || "Revoked nominee"}
                        </span>
                        <Badge status="seal">
                          {req.nomineeId?.relationship || "Nominee"}
                        </Badge>
                      </div>
                      {req.nomineeId?.email && (
                        <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                          {req.nomineeId.email}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-[var(--text-primary)] flex items-center gap-1.5">
                        <FolderLock className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                        <span>{req.assetId?.title || "Unknown asset"}</span>
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {req.assetId?.category?.replace(/_/g, " ") || "Protected asset"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-[var(--text-secondary)] font-mono tabular-nums space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                        <span>Claimed: {formatDate(req.requestedAt)}</span>
                      </div>
                      {req.releasedAt && (
                        <div className="flex items-center gap-1.5 text-[var(--status-success)] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Released: {formatDate(req.releasedAt)}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Badge status={req.status} dot>
                        {req.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {req.nomineeId?.email ? (
                        <Button
                          variant="outline"
                          size="sm"
                          icon={Send}
                          onClick={() => {
                            setResendError(null);
                            setResendTarget(req);
                          }}
                        >
                          Resend Link
                        </Button>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            pagination={requestsPagination}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={!!resendTarget}
        onClose={() => {
          setResendTarget(null);
          setResendError(null);
        }}
        onConfirm={handleResendConfirm}
        title="Resend Release Link?"
        message={`Send a fresh inheritance release link to ${resendTarget?.nomineeId?.email}?`}
        confirmText="Resend Link"
        variant="primary"
        loading={resendLoading}
        error={resendError}
      />
    </div>
  );
};

export default AccessClaims;
