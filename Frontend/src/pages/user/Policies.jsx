import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  fetchPolicies,
  createPolicy,
  updatePolicy,
  deletePolicy,
} from "../../features/policies/policySlice.js";
import { fetchNominees } from "../../features/nominees/nomineeSlice.js";
import { fetchAssets } from "../../features/assets/assetSlice.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import Input from "../../components/common/Input.jsx";
import Select from "../../components/common/Select.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import Badge from "../../components/common/Badge.jsx";
import { CardGridSkeleton } from "../../components/common/Skeleton.jsx";
import {
  BookOpen,
  Plus,
  Edit3,
  Trash2,
  Users,
  CheckSquare,
  Square,
} from "lucide-react";

const Policies = () => {
  const dispatch = useDispatch();
  const { items: policies = [], loading, error } = useSelector((state) => state.policies);
  const nominees = useSelector((state) => state.nominees.items) || [];
  const assets = useSelector((state) => state.assets.items) || [];

  const [isOpen, setIsOpen] = useState(false);
  const [deletePolicyId, setDeletePolicyId] = useState(null);
  const [editingPolicy, setEditingPolicy] = useState(null);
  const [modalError, setModalError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const [nomineeId, setNomineeId] = useState("");
  const [inactivityDays, setInactivityDays] = useState(30);
  const [ownerResponseDays, setOwnerResponseDays] = useState(3);
  const [nomineeResponseDays, setNomineeResponseDays] = useState(7);
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [formErrors, setFormErrors] = useState({});

  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchPolicies());
    dispatch(fetchNominees());
    dispatch(fetchAssets());
  }, [dispatch]);

  const handleOpenAdd = () => {
    setEditingPolicy(null);
    setNomineeId(nominees[0]?._id || "");
    setInactivityDays(30);
    setOwnerResponseDays(3);
    setNomineeResponseDays(7);
    setSelectedAssets([]);
    setFormErrors({});
    setModalError(null);
    setIsOpen(true);
  };

  const handleOpenEdit = (policy) => {
    setEditingPolicy(policy);
    setNomineeId(policy.nomineeId?._id || policy.nomineeId || "");
    setInactivityDays(policy.inactivityDays);
    setOwnerResponseDays(policy.ownerResponseDays || 3);
    setNomineeResponseDays(policy.nomineeResponseDays || 7);
    setSelectedAssets(policy.assets.map((a) => a._id || a));
    setFormErrors({});
    setModalError(null);
    setIsOpen(true);
  };

  const validate = () => {
    const errors = {};
    if (!nomineeId) errors.nomineeId = "A designated nominee is required";
    if (!inactivityDays || Number(inactivityDays) <= 0) {
      errors.inactivityDays = "Inactivity period must be at least 1 day";
    }
    if (!ownerResponseDays || Number(ownerResponseDays) <= 0) {
      errors.ownerResponseDays = "Owner response period must be at least 1 day";
    }
    if (!nomineeResponseDays || Number(nomineeResponseDays) <= 0) {
      errors.nomineeResponseDays = "Nominee response period must be at least 1 day";
    }
    if (selectedAssets.length === 0) {
      errors.assets = "Please assign at least one vault asset to this policy";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setModalError(null);

    const payload = {
      nomineeId,
      inactivityDays: Number(inactivityDays),
      ownerResponseDays: Number(ownerResponseDays),
      nomineeResponseDays: Number(nomineeResponseDays),
      assets: selectedAssets,
    };

    if (editingPolicy) {
      const result = await dispatch(
        updatePolicy({ policyId: editingPolicy._id, policyData: payload })
      );
      if (updatePolicy.fulfilled.match(result)) {
        setIsOpen(false);
        setModalError(null);
        dispatch(fetchPolicies());
      } else {
        setModalError(result.payload || "Failed to update policy.");
      }
    } else {
      const result = await dispatch(createPolicy(payload));
      if (createPolicy.fulfilled.match(result)) {
        setIsOpen(false);
        setModalError(null);
        dispatch(fetchPolicies());
      } else {
        setModalError(result.payload || "Failed to create policy.");
      }
    }
  };

  const handleAssetToggle = (assetId) => {
    if (selectedAssets.includes(assetId)) {
      setSelectedAssets(selectedAssets.filter((id) => id !== assetId));
    } else {
      setSelectedAssets([...selectedAssets, assetId]);
    }
  };

  const handleDeleteConfirm = async () => {
    if (deletePolicyId) {
      setDeleteError(null);
      const result = await dispatch(deletePolicy(deletePolicyId));
      if (deletePolicy.fulfilled.match(result)) {
        setDeletePolicyId(null);
      } else {
        setDeleteError(result.payload || "Failed to revoke policy.");
      }
    }
  };

  const nomineeOptions = nominees.map((n) => ({
    value: n._id,
    label: `${n.name} (${n.relationship})`,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inheritance policies"
        subtitle="Configure automated succession triggers, timeout windows, and map confidential assets to verified nominees."
        action={
          <Button onClick={handleOpenAdd} icon={Plus} size="md" disabled={nominees.length === 0}>
            New policy
          </Button>
        }
      />

      {error && policies.length > 0 && !isOpen && !deletePolicyId && (
        <AlertBanner tone="error">{error}</AlertBanner>
      )}

      {nominees.length === 0 ? (
        <EmptyState
          title="Appoint a nominee first"
          description="Inheritance policies link confidential assets to a designated nominee. Register at least one trusted nominee before configuring succession rules."
          icon={Users}
          actionText="Appoint nominee"
          onAction={() => navigate("/user/nominees")}
        />
      ) : loading && policies.length === 0 ? (
        <CardGridSkeleton count={2} cols="lg:grid-cols-2" />
      ) : error && policies.length === 0 ? (
        <ErrorState
          title="Unable to load policies"
          message={error}
          onRetry={() => dispatch(fetchPolicies())}
        />
      ) : policies.length === 0 ? (
        <EmptyState
          title="No active policies created"
          description="Create your first policy to map credentials and documents to nominees and define inactivity thresholds."
          icon={BookOpen}
          actionText="Create succession policy"
          onAction={handleOpenAdd}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {policies.map((policy) => {
            const nomineeObj = policy.nomineeId || {};
            return (
              <article
                key={policy._id}
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-xl p-5 sm:p-6 transition-colors duration-150 flex flex-col justify-between"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <Badge status="released">
                      {policy.triggerType} trigger
                    </Badge>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(policy)}
                        aria-label={`Edit policy for ${nomineeObj.name || "nominee"}`}
                        title="Edit policy"
                        className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setDeletePolicyId(policy._id);
                        }}
                        aria-label={`Delete policy for ${nomineeObj.name || "nominee"}`}
                        title="Delete policy"
                        className="p-1.5 text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-tint)] rounded-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <Users className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    <span className="truncate">{nomineeObj.name || "Appointed nominee"}</span>
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Relationship: {nomineeObj.relationship || "Designated successor"}
                  </p>

                  {/* Timing Windows */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[var(--bg-subtle)] p-3.5 rounded-lg border border-[var(--border-subtle)]">
                    <div>
                      <span className="text-[11px] text-[var(--text-muted)] block">
                        Inactivity threshold
                      </span>
                      <strong className="text-sm font-mono tabular-nums font-semibold text-[var(--text-primary)] mt-0.5 block">
                        {policy.inactivityDays} days
                      </strong>
                    </div>

                    <div>
                      <span className="text-[11px] text-[var(--text-muted)] block">
                        Owner grace
                      </span>
                      <strong className="text-sm font-mono tabular-nums font-semibold text-[var(--text-primary)] mt-0.5 block">
                        {policy.ownerResponseDays || 3} days
                      </strong>
                    </div>

                    <div>
                      <span className="text-[11px] text-[var(--text-muted)] block">
                        Nominee window
                      </span>
                      <strong className="text-sm font-mono tabular-nums font-semibold text-[var(--text-primary)] mt-0.5 block">
                        {policy.nomineeResponseDays || 7} days
                      </strong>
                    </div>
                  </div>

                  {/* Assigned Assets */}
                  <div className="mt-4">
                    <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">
                      Assigned vault assets ({policy.assets.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                      {policy.assets.map((asset) => (
                        <span
                          key={asset._id || asset}
                          className="text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] px-2.5 py-1 rounded-md"
                        >
                          {asset.title || "Unknown asset"}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-[var(--border-subtle)] mt-5 pt-3.5 flex items-center justify-between">
                  <span className="text-xs text-[var(--text-muted)]">Policy status</span>
                  <Badge status="active" dot>
                    {policy.status}
                  </Badge>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Policy Modal */}
      <Modal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setModalError(null);
        }}
        title={editingPolicy ? "Modify succession policy" : "Set up inheritance policy"}
        size="lg"
        error={modalError}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Designated nominee"
            id="nomineeId"
            options={nomineeOptions}
            placeholder="Choose nominee appointee"
            value={nomineeId}
            onChange={(e) => setNomineeId(e.target.value)}
            error={formErrors.nomineeId}
            helperText="Nominee who will receive access to the assigned assets upon inactivity completion."
            required
            disabled={!!editingPolicy}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Inactivity threshold (days)"
              id="inactivityDays"
              type="number"
              min="1"
              placeholder="30"
              value={inactivityDays}
              onChange={(e) => setInactivityDays(e.target.value)}
              error={formErrors.inactivityDays}
              helperText="Silence before checks start"
              required
            />

            <Input
              label="Owner grace (days)"
              id="ownerResponseDays"
              type="number"
              min="1"
              placeholder="3"
              value={ownerResponseDays}
              onChange={(e) => setOwnerResponseDays(e.target.value)}
              error={formErrors.ownerResponseDays}
              helperText="Your confirmation window"
              required
            />

            <Input
              label="Nominee window (days)"
              id="nomineeResponseDays"
              type="number"
              min="1"
              placeholder="7"
              value={nomineeResponseDays}
              onChange={(e) => setNomineeResponseDays(e.target.value)}
              error={formErrors.nomineeResponseDays}
              helperText="Nominee response window"
              required
            />
          </div>

          {/* Accessible Asset Selection Checklist */}
          <div className="flex flex-col gap-1.5">
            <div className="text-xs font-medium text-[var(--text-secondary)] flex items-center justify-between">
              <span>Assign vault assets to this policy</span>
              <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                {selectedAssets.length} of {assets.length} selected
              </span>
            </div>

            {assets.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] italic p-3 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-lg">
                No vault assets deposited yet. Deposit assets first before assigning.
              </p>
            ) : (
              <div
                role="group"
                aria-label="Vault assets"
                className="max-h-48 overflow-y-auto border border-[var(--border-strong)] bg-[var(--bg-surface)] rounded-lg p-1.5 space-y-1"
              >
                {assets.map((asset) => {
                  const isChecked = selectedAssets.includes(asset._id);
                  return (
                    <button
                      key={asset._id}
                      type="button"
                      role="checkbox"
                      aria-checked={isChecked}
                      onClick={() => handleAssetToggle(asset._id)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md cursor-pointer text-xs text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                        isChecked
                          ? "bg-[var(--accent-primary-tint)] text-[var(--text-primary)] font-medium"
                          : "hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate min-w-0">
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-[var(--accent-primary-ink)] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                        )}
                        <span className="truncate">{asset.title}</span>
                      </div>
                      <span className="text-[11px] text-[var(--text-muted)] font-mono ml-2 shrink-0">
                        {asset.category.replace(/_/g, " ")}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {formErrors.assets && (
              <span className="text-xs text-[var(--status-danger)] font-medium">
                {formErrors.assets}
              </span>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {editingPolicy ? "Update policy" : "Activate policy"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletePolicyId}
        onClose={() => {
          setDeletePolicyId(null);
          setDeleteError(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Revoke succession policy?"
        message="This deletes the policy configuration. Nominees will no longer be eligible to claim access to these assets on inactivity."
        confirmText="Revoke policy"
        loading={loading}
        error={deleteError}
      />
    </div>
  );
};

export default Policies;
