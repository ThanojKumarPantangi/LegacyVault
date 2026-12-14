import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import apiClient from "../../services/apiClient.js";
import ThemeToggle from "../../components/common/ThemeToggle.jsx";
import BrandMark from "../../components/common/BrandMark.jsx";
import Button from "../../components/common/Button.jsx";
import Badge from "../../components/common/Badge.jsx";
import Modal from "../../components/common/Modal.jsx";
import Spinner from "../../components/common/Spinner.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import {
  Lock,
  Download,
  Copy,
  Check,
  FileBox,
  ShieldCheck,
  AlertTriangle,
  FolderLock,
  Eye,
} from "lucide-react";

const releasedRequests = new Map();

const ReleasedInheritance = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState(() =>
    token ? null : "Missing release token parameter."
  );
  const [downloadError, setDownloadError] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [releaseData, setReleaseData] = useState(null);
  const [previewingId, setPreviewingId] = useState(null);
  const [previewFile, setPreviewFile] = useState(null); // { name, mimeType, url, text }
  const [previewError, setPreviewError] = useState(null);

  const isPreviewable = (mimeType = "") =>
    mimeType.startsWith("image/") ||
    mimeType === "application/pdf" ||
    mimeType.startsWith("text/");

  const closePreview = () => {
    if (previewFile?.url) {
      window.URL.revokeObjectURL(previewFile.url);
    }
    setPreviewFile(null);
    setPreviewError(null);
  };

  useEffect(() => {
    return () => {
      if (previewFile?.url) {
        window.URL.revokeObjectURL(previewFile.url);
      }
    };
  }, [previewFile]);

  useEffect(() => {
    if (!token) return;
    let active = true;

    let request = releasedRequests.get(token);
    if (!request) {
      request = apiClient.get(`/verification/released?token=${encodeURIComponent(token)}`);
      releasedRequests.set(token, request);
    }

    request
      .then((res) => {
        if (!active) return;
        setReleaseData(res.data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Invalid or expired release link.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleCopy = (assetId, text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(assetId);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDownloadFile = async (assetId, originalName) => {
    setDownloadError(null);
    setDownloadingId(assetId);
    try {
      const res = await apiClient.get(
        `/verification/released/${assetId}/file?token=${encodeURIComponent(token)}`,
        { responseType: "blob" }
      );
      const url = window.URL.createObjectURL(res.data);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(err.message || "Failed to download decrypted file.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handlePreviewFile = async (asset) => {
    const { _id: assetId, fileMetadata } = asset;
    if (!fileMetadata?.originalName) return;

    setDownloadError(null);
    setPreviewError(null);
    setPreviewingId(assetId);
    try {
      const res = await apiClient.get(
        `/verification/released/${assetId}/file?token=${encodeURIComponent(token)}`,
        { responseType: "blob" }
      );
      const mimeType = fileMetadata.mimeType || res.data?.type || "";
      if (mimeType.startsWith("text/")) {
        const text = await res.data.text();
        setPreviewFile({ name: fileMetadata.originalName, mimeType, text });
      } else {
        const url = window.URL.createObjectURL(res.data);
        setPreviewFile({ name: fileMetadata.originalName, mimeType, url });
      }
    } catch (err) {
      setPreviewError(err.message || "Failed to preview decrypted file.");
      setPreviewFile({ name: fileMetadata.originalName, mimeType: fileMetadata.mimeType || "" });
    } finally {
      setPreviewingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-between">
      <header className="w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-sm px-4 sm:px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-lg">
            <BrandMark subtitle="Released inheritance" />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {loading ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-12 flex flex-col items-center justify-center gap-3">
            <Spinner size="lg" className="text-[var(--accent-primary)]" />
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              Decrypting authorized inheritance assets...
            </p>
          </div>
        ) : error ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-8 text-center max-w-lg mx-auto space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--status-danger-tint)] border border-[var(--status-danger-border)] text-[var(--status-danger)] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-medium text-[var(--text-primary)]">
              Unable to unlock release
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">{error}</p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link to="/recover-release">
                <Button variant="primary" size="md">
                  Recover Release Link
                </Button>
              </Link>
              <Link to="/">
                <Button variant="secondary" size="md">
                  Return Home
                </Button>
              </Link>
            </div>
          </div>
        ) : releaseData ? (
          <>
            {/* Summary Banner */}
            <div
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-3"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[var(--status-success-tint)] border border-[var(--status-success-border)] text-[var(--status-success)] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-lg font-bold text-[var(--text-primary)]">
                      Authorized Inheritance Release
                    </h1>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      Prepared for <strong>{releaseData.nomineeName}</strong> ({releaseData.relationship}) from{" "}
                      <strong>{releaseData.ownerName}</strong>
                    </p>
                  </div>
                </div>
                <Badge status="approved">
                  {releaseData.assets?.length || 0}{" "}
                  {(releaseData.assets?.length || 0) === 1 ? "Asset" : "Assets"} Released
                </Badge>
              </div>
              {releaseData.releasedAt && (
                <p className="text-xs text-[var(--text-muted)]">
                  Released on {new Date(releaseData.releasedAt).toLocaleString()}
                </p>
              )}
            </div>

            {downloadError && <AlertBanner tone="error">{downloadError}</AlertBanner>}

            {/* Released Assets List */}
            {releaseData.assets?.length === 0 ? (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-8 text-center text-sm text-[var(--text-secondary)]">
                No assets are currently assigned to this release.
              </div>
            ) : (
              <div className="space-y-4">
                {releaseData.assets.map((asset) => (
                  <div
                    key={asset._id}
                    className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-4"
                    style={{ boxShadow: "var(--shadow-card)" }}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <FolderLock className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                          <h2 className="text-base font-bold text-[var(--text-primary)]">
                            {asset.title}
                          </h2>
                        </div>
                        {asset.description && (
                          <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                            {asset.description}
                          </p>
                        )}
                      </div>
                      <Badge status="default">
                        {asset.category?.replace(/_/g, " ") || "ASSET"}
                      </Badge>
                    </div>

                    {/* Decrypted Text Credentials */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-[var(--status-success)]" />
                          Decrypted Credentials &amp; Notes
                        </span>
                        {asset.sensitiveData && (
                          <button
                            type="button"
                            onClick={() => handleCopy(asset._id, asset.sensitiveData)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary-ink)] hover:underline cursor-pointer"
                          >
                            {copiedId === asset._id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[var(--status-success)]" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {asset.sensitiveData ? (
                        <div className="p-3.5 bg-slate-900 text-slate-100 dark:bg-slate-950 rounded-lg border border-slate-800">
                          <pre className="text-xs font-mono text-emerald-400 dark:text-emerald-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                            {asset.sensitiveData}
                          </pre>
                        </div>
                      ) : (
                        <p className="text-xs text-[var(--text-muted)] italic">
                          No encrypted text notes stored for this asset.
                        </p>
                      )}
                    </div>

                    {/* File Attachment */}
                    {asset.fileMetadata?.originalName && (
                      <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-primary)] shrink-0">
                            <FileBox className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                              {asset.fileMetadata.originalName}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              {(asset.fileMetadata.size / 1024).toFixed(1)} KB •{" "}
                              {asset.fileMetadata.mimeType}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {isPreviewable(asset.fileMetadata.mimeType) && (
                            <Button
                              onClick={() => handlePreviewFile(asset)}
                              loading={previewingId === asset._id}
                              icon={Eye}
                              variant="secondary"
                              size="sm"
                            >
                              Preview
                            </Button>
                          )}
                          <Button
                            onClick={() =>
                              handleDownloadFile(asset._id, asset.fileMetadata.originalName)
                            }
                            loading={downloadingId === asset._id}
                            icon={Download}
                            variant="outline"
                            size="sm"
                          >
                            Download Decrypted
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : null}
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-4 text-center text-xs text-[var(--text-muted)]">
        &copy; {new Date().getFullYear()} LegacyVault. Encrypted Digital Inheritance.
      </footer>

      <Modal
        isOpen={!!previewFile}
        onClose={closePreview}
        title={previewFile?.name || "File Preview"}
        size="xl"
        error={previewError}
      >
        {previewFile && !previewError && (
          <div className="space-y-3">
            {previewFile.mimeType.startsWith("image/") && previewFile.url && (
              <div className="flex justify-center bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-lg p-3">
                <img
                  src={previewFile.url}
                  alt={previewFile.name}
                  className="max-h-[65vh] w-auto object-contain rounded"
                />
              </div>
            )}

            {previewFile.mimeType === "application/pdf" && previewFile.url && (
              <iframe
                src={previewFile.url}
                title={previewFile.name}
                className="w-full h-[65vh] rounded-lg border border-[var(--border-subtle)]"
              />
            )}

            {previewFile.mimeType.startsWith("text/") && previewFile.text !== undefined && (
              <div className="p-4 bg-slate-900 text-slate-100 dark:bg-slate-950 rounded-lg border border-slate-800 max-h-[65vh] overflow-auto">
                <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed">
                  {previewFile.text}
                </pre>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ReleasedInheritance;
