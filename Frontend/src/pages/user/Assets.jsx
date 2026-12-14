import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAssets,
  fetchAssetDetails,
  createAsset,
  deleteAsset,
  clearAssetDetails,
} from "../../features/assets/assetSlice.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import Input from "../../components/common/Input.jsx";
import Textarea from "../../components/common/Textarea.jsx";
import Select from "../../components/common/Select.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import Spinner from "../../components/common/Spinner.jsx";
import Badge from "../../components/common/Badge.jsx";
import { CardGridSkeleton } from "../../components/common/Skeleton.jsx";
import {
  FolderLock,
  Plus,
  FileText,
  Download,
  Eye,
  Trash2,
  Calendar,
  FileBox,
  Lock,
  Search,
  UploadCloud,
  X,
  Copy,
  Check,
} from "lucide-react";
import apiClient from "../../services/apiClient.js";

const CATEGORIES = [
  { value: "BANK_ACCOUNT", label: "Bank Account Credentials" },
  { value: "INSURANCE", label: "Insurance Policy" },
  { value: "INVESTMENT", label: "Investment Details" },
  { value: "PROPERTY", label: "Property Deed/Document" },
  { value: "DIGITAL_WALLET", label: "Crypto / Digital Wallet" },
  { value: "PASSWORD", label: "Master Credentials / Passwords" },
  { value: "LEGAL_DOCUMENT", label: "Legal Wills & Directives" },
  { value: "IDENTITY_DOCUMENT", label: "Passport / ID Documents" },
  { value: "PERSONAL_DOCUMENT", label: "Personal Photos & Letters" },
  { value: "OTHER", label: "Other Confidential Asset" },
];

const CATEGORY_LABELS = Object.fromEntries(CATEGORIES.map((c) => [c.value, c.label]));

const Assets = () => {
  const dispatch = useDispatch();
  const { items = [], selectedAsset, loading, error } = useSelector((state) => state.assets);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [deleteAssetId, setDeleteAssetId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [addError, setAddError] = useState(null);
  const [detailsError, setDetailsError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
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

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("BANK_ACCOUNT");
  const [description, setDescription] = useState("");
  const [sensitiveData, setSensitiveData] = useState("");
  const [file, setFile] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    dispatch(fetchAssets());
  }, [dispatch]);

  const handleAddOpen = () => {
    setTitle("");
    setCategory("BANK_ACCOUNT");
    setDescription("");
    setSensitiveData("");
    setFile(null);
    setFormErrors({});
    setAddError(null);
    setIsAddOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!title.trim()) errors.title = "Asset title is required";
    if (!category) errors.category = "Category is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateAsset = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setAddError(null);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("category", category);
    formData.append("description", description);
    if (sensitiveData) formData.append("sensitiveData", sensitiveData);
    if (file) formData.append("file", file);

    const result = await dispatch(createAsset(formData));
    if (createAsset.fulfilled.match(result)) {
      setIsAddOpen(false);
      setAddError(null);
      dispatch(fetchAssets());
    } else {
      setAddError(result.payload || "Failed to store asset.");
    }
  };

  const handleViewDetails = async (assetId) => {
    dispatch(clearAssetDetails());
    setDetailsError(null);
    setIsDetailsOpen(true);
    setCopied(false);
    const result = await dispatch(fetchAssetDetails(assetId));
    if (fetchAssetDetails.rejected.match(result)) {
      setDetailsError(result.payload || "Failed to decrypt asset details.");
    }
  };

  const handleCopyNotes = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteConfirm = async () => {
    if (deleteAssetId) {
      setDeleteError(null);
      const result = await dispatch(deleteAsset(deleteAssetId));
      if (deleteAsset.fulfilled.match(result)) {
        setDeleteAssetId(null);
      } else {
        setDeleteError(result.payload || "Failed to purge asset.");
      }
    }
  };

  const handleDownloadFile = async (assetId, originalName) => {
    setDetailsError(null);
    try {
      const res = await apiClient.get(`/assets/${assetId}/file`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(res.data);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setDetailsError(err.message || "Failed to download decrypted file.");
    }
  };

  const handlePreviewFile = async (asset) => {
    const { _id: assetId, fileMetadata } = asset;
    if (!fileMetadata?.originalName) return;

    setDetailsError(null);
    setPreviewError(null);
    setPreviewLoading(true);
    try {
      const res = await apiClient.get(`/assets/${assetId}/file`, {
        responseType: "blob",
      });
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
      setPreviewLoading(false);
    }
  };

  const filteredAssets = useMemo(() => {
    return items.filter((asset) => {
      const matchesSearch =
        asset.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (asset.description &&
          asset.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCat =
        !selectedCategoryFilter || asset.category === selectedCategoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [items, searchQuery, selectedCategoryFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Confidential vault assets"
        subtitle="Store encrypted accounts, credentials, private directives, and confidential succession documents."
        action={
          <Button onClick={handleAddOpen} icon={Plus} size="md">
            New vault asset
          </Button>
        }
      />

      {error && items.length > 0 && !isAddOpen && !isDetailsOpen && !deleteAssetId && (
        <AlertBanner tone="error">{error}</AlertBanner>
      )}

      {/* Search & Filter Controls */}
      {items.length > 0 && (
        <div
          className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 rounded-xl"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by title or summary..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search assets"
              className="w-full h-9 pl-9 pr-3 text-xs sm:text-sm bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--focus-ring)] transition-colors"
            />
          </div>

          <div className="w-full sm:w-64">
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="w-full h-9 px-3 text-xs sm:text-sm bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--focus-ring)] cursor-pointer"
            >
              <option value="">All categories ({items.length})</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {loading && items.length === 0 ? (
        <CardGridSkeleton count={3} />
      ) : error && items.length === 0 ? (
        <ErrorState
          title="Unable to load vault assets"
          message={error}
          onRetry={() => dispatch(fetchAssets())}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No confidential assets deposited"
          description="Assets stored here are encrypted with AES-256-GCM. Link them to appointed nominees through Inheritance Policies."
          icon={FolderLock}
          actionText="Deposit first asset"
          onAction={handleAddOpen}
        />
      ) : filteredAssets.length === 0 ? (
        <div className="p-8 text-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl my-4">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No assets match your current filters
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Reset the category filter or search query to view all vault records.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategoryFilter("");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAssets.map((asset) => (
            <article
              key={asset._id}
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-xl p-5 transition-colors duration-150 flex flex-col justify-between"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <Badge status="default">
                    {CATEGORY_LABELS[asset.category] || asset.category.replace(/_/g, " ")}
                  </Badge>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleViewDetails(asset._id)}
                      aria-label={`Decrypt and inspect ${asset.title}`}
                      title="Decrypt and view details"
                      className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError(null);
                        setDeleteAssetId(asset._id);
                      }}
                      aria-label={`Delete ${asset.title}`}
                      title="Delete asset"
                      className="p-1.5 text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-tint)] rounded-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  <button
                    type="button"
                    onClick={() => handleViewDetails(asset._id)}
                    className="hover:text-[var(--accent-primary-ink)] transition-colors text-left truncate w-full cursor-pointer focus:outline-none focus-visible:underline"
                  >
                    {asset.title}
                  </button>
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1.5 line-clamp-2 leading-relaxed">
                  {asset.description || "No public summary provided."}
                </p>
              </div>

              <div className="border-t border-[var(--border-subtle)] mt-5 pt-3.5 flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[11px]">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(asset.createdAt).toLocaleDateString()}
                </span>
                {asset.fileMetadata?.originalName ? (
                  <span className="text-[11px] font-medium text-[var(--accent-primary-ink)] bg-[var(--accent-primary-tint)] px-2 py-0.5 rounded-md border border-[var(--accent-primary-border)] inline-flex items-center gap-1 truncate max-w-[140px]">
                    <FileText className="w-3 h-3 shrink-0" />
                    <span className="truncate">{asset.fileMetadata.originalName}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[var(--status-success)]">
                    <Lock className="w-3 h-3" /> Encrypted text
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add Asset Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => {
          setIsAddOpen(false);
          setAddError(null);
        }}
        title="Deposit asset into vault"
        subtitle="Sensitive credentials and files are encrypted prior to database storage."
        size="lg"
        error={addError}
      >
        <form onSubmit={handleCreateAsset} className="space-y-4">
          <Input
            label="Asset title"
            id="title"
            placeholder="e.g. Primary commercial bank PINs & wire instructions"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={formErrors.title}
            required
          />

          <Select
            label="Asset classification"
            id="category"
            options={CATEGORIES}
            placeholder=""
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />

          <Textarea
            label="Public description"
            id="description"
            rows={2}
            placeholder="Optional unencrypted summary (e.g. Account held at Chase Bank, branch #441)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            helperText="Visible in your vault index without decrypting the payload."
          />

          <Textarea
            label="Sensitive credentials & notes (AES-256 encrypted)"
            labelIcon={Lock}
            id="sensitiveData"
            rows={4}
            placeholder="Paste passwords, seed phrases, PINs, or private notes. Encrypted before storage."
            value={sensitiveData}
            onChange={(e) => setSensitiveData(e.target.value)}
            textareaClassName="font-mono text-xs bg-[var(--bg-subtle)]"
          />

          {/* File Upload */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Attach confidential file (encrypted)
            </label>

            <div className="w-full border border-dashed border-[var(--border-strong)] rounded-xl p-4 bg-[var(--bg-subtle)]/60">
              {!file ? (
                <div className="flex flex-col items-center justify-center text-center py-2.5">
                  <UploadCloud className="w-7 h-7 text-[var(--text-muted)] mb-2" />
                  <label
                    htmlFor="asset-file-upload"
                    className="cursor-pointer text-xs font-semibold text-[var(--accent-primary-ink)] hover:underline"
                  >
                    Select confidential document to encrypt
                    <input
                      id="asset-file-upload"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">
                    Supports PDF, JPG, PNG, WebP (up to 40 MB)
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 p-2.5 bg-[var(--bg-surface)] rounded-lg border border-[var(--border-subtle)]">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4.5 h-4.5 text-[var(--accent-primary-ink)] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {file.name}
                      </p>
                      <p className="text-[11px] font-mono text-[var(--text-muted)]">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    aria-label="Remove attached file"
                    className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-tint)] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Encrypt &amp; store asset
            </Button>
          </div>
        </form>
      </Modal>

      {/* Asset Details Modal */}
      <Modal
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setDetailsError(null);
        }}
        title="Decrypted asset record"
        subtitle="Displayed in memory only for your active session."
        size="lg"
        error={detailsError}
      >
        {loading && !selectedAsset ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Spinner size="md" className="text-[var(--accent-primary)]" />
            <span className="text-xs text-[var(--text-muted)]">Decrypting master record...</span>
          </div>
        ) : selectedAsset ? (
          <div className="space-y-5">
            <div className="border-b border-[var(--border-subtle)] pb-4">
              <span className="text-xs text-[var(--text-muted)]">Asset title</span>
              <h4 className="text-lg font-semibold text-[var(--text-primary)] mt-0.5">
                {selectedAsset.title}
              </h4>
              <div className="flex flex-wrap items-center gap-2 mt-2.5">
                <Badge status="default">
                  {CATEGORY_LABELS[selectedAsset.category] ||
                    selectedAsset.category.replace(/_/g, " ")}
                </Badge>
                <Badge status="active" dot>
                  {selectedAsset.status}
                </Badge>
              </div>
            </div>

            <div>
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Public description
              </span>
              <p className="text-xs sm:text-sm text-[var(--text-primary)] mt-1.5 leading-relaxed bg-[var(--bg-subtle)] p-3.5 rounded-lg border border-[var(--border-subtle)]">
                {selectedAsset.description || "No public summary provided."}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[var(--status-success)]" />
                  Decrypted credentials (in-memory only)
                </span>
                {selectedAsset.sensitiveData && (
                  <button
                    type="button"
                    onClick={() => handleCopyNotes(selectedAsset.sensitiveData)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary-ink)] hover:underline cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[var(--status-success)]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? "Copied" : "Copy to clipboard"}</span>
                  </button>
                )}
              </div>

              {selectedAsset.sensitiveData ? (
                <div className="p-4 bg-[#0B0E11] text-[#EEF2F5] rounded-lg border border-[var(--border-strong)]">
                  <pre className="text-xs font-mono text-[#64D2C7] overflow-x-auto whitespace-pre-wrap leading-relaxed">
                    {selectedAsset.sensitiveData}
                  </pre>
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)] italic">
                  No sensitive text notes recorded.
                </p>
              )}
            </div>

            {selectedAsset.fileMetadata ? (
              <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[var(--accent-primary-tint)] text-[var(--accent-primary-ink)] border border-[var(--accent-primary-border)] flex items-center justify-center shrink-0">
                    <FileBox className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {selectedAsset.fileMetadata.originalName}
                    </h5>
                    <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                      {(selectedAsset.fileMetadata.size / 1024).toFixed(1)} KB ·{" "}
                      {selectedAsset.fileMetadata.mimeType}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {isPreviewable(selectedAsset.fileMetadata.mimeType) && (
                    <Button
                      onClick={() => handlePreviewFile(selectedAsset)}
                      loading={previewLoading}
                      icon={Eye}
                      variant="outline"
                      size="sm"
                    >
                      Preview
                    </Button>
                  )}
                  <Button
                    onClick={() =>
                      handleDownloadFile(
                        selectedAsset._id,
                        selectedAsset.fileMetadata.originalName
                      )
                    }
                    icon={Download}
                    variant="secondary"
                    size="sm"
                  >
                    Download decrypted
                  </Button>
                </div>
              </div>
            ) : null}

            <div className="flex justify-end pt-4 border-t border-[var(--border-subtle)]">
              <Button variant="secondary" onClick={() => setIsDetailsOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : !detailsError ? (
          <p className="text-xs text-[var(--status-danger)]">
            Failed to decrypt asset details.
          </p>
        ) : null}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteAssetId}
        onClose={() => {
          setDeleteAssetId(null);
          setDeleteError(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Permanently purge vault asset?"
        message="This will permanently destroy this record and remove any encrypted attachment from storage. This action cannot be reversed."
        confirmText="Purge asset"
        loading={loading}
        error={deleteError}
      />

      {/* File Preview Modal */}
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

export default Assets;
