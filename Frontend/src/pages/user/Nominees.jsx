import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchNominees,
  addNominee,
  updateNominee,
  deleteNominee,
  resendNomineeVerification,
} from "../../features/nominees/nomineeSlice.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import Input from "../../components/common/Input.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import Badge from "../../components/common/Badge.jsx";
import { CardGridSkeleton } from "../../components/common/Skeleton.jsx";
import {
  Users,
  Plus,
  Edit3,
  Trash2,
  Mail,
  Send,
  Clock,
  UserCheck,
} from "lucide-react";

const Nominees = () => {
  const dispatch = useDispatch();
  const { items = [], loading, error } = useSelector((state) => state.nominees);

  const [isOpen, setIsOpen] = useState(false);
  const [deleteNomineeId, setDeleteNomineeId] = useState(null);
  const [editingNominee, setEditingNominee] = useState(null);
  const [modalError, setModalError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [resendNominee, setResendNominee] = useState(null);
  const [resendError, setResendError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [relationship, setRelationship] = useState("");
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    dispatch(fetchNominees());
  }, [dispatch]);

  const handleOpenAdd = () => {
    setEditingNominee(null);
    setName("");
    setEmail("");
    setRelationship("");
    setFormErrors({});
    setModalError(null);
    setIsOpen(true);
  };

  const handleOpenEdit = (nominee) => {
    setEditingNominee(nominee);
    setName(nominee.name);
    setEmail(nominee.email);
    setRelationship(nominee.relationship);
    setFormErrors({});
    setModalError(null);
    setIsOpen(true);
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    setModalError(null);
  };

  const validate = () => {
    const errors = {};
    if (!name.trim()) errors.name = "Full name is required";
    if (!email.trim()) errors.email = "Email address is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = "Enter a valid email address";
    if (!relationship.trim()) errors.relationship = "Relationship is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setModalError(null);

    if (editingNominee) {
      const result = await dispatch(
        updateNominee({
          nomineeId: editingNominee._id,
          nomineeData: { name, email, relationship },
        })
      );
      if (updateNominee.fulfilled.match(result)) {
        handleCloseModal();
      } else {
        setModalError(result.payload || "Failed to update nominee.");
      }
    } else {
      const result = await dispatch(addNominee({ name, email, relationship }));
      if (addNominee.fulfilled.match(result)) {
        handleCloseModal();
      } else {
        setModalError(result.payload || "Failed to add nominee.");
      }
    }
  };

  const handleDeleteConfirm = async () => {
    if (deleteNomineeId) {
      setDeleteError(null);
      const result = await dispatch(deleteNominee(deleteNomineeId));
      if (deleteNominee.fulfilled.match(result)) {
        setDeleteNomineeId(null);
      } else {
        setDeleteError(result.payload || "Failed to revoke nominee.");
      }
    }
  };

  const handleResendConfirm = async () => {
    if (!resendNominee) return;
    setResendError(null);
    setSuccessMessage(null);
    const result = await dispatch(resendNomineeVerification(resendNominee._id));
    if (resendNomineeVerification.fulfilled.match(result)) {
      setSuccessMessage(`Verification email resent to ${resendNominee.email}.`);
      setResendNominee(null);
    } else {
      setResendError(result.payload || "Failed to resend verification email.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Trusted nominees"
        subtitle="Manage designated recipients eligible to inherit assigned assets after inactivity verification."
        action={
          <Button onClick={handleOpenAdd} icon={Plus} size="md">
            Appoint nominee
          </Button>
        }
      />

      {error && items.length > 0 && !isOpen && !deleteNomineeId && !resendNominee && (
        <AlertBanner tone="error">{error}</AlertBanner>
      )}

      {successMessage && <AlertBanner tone="success">{successMessage}</AlertBanner>}

      {loading && items.length === 0 ? (
        <CardGridSkeleton count={3} />
      ) : error && items.length === 0 ? (
        <ErrorState
          title="Unable to load nominees"
          message={error}
          onRetry={() => dispatch(fetchNominees())}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No nominees appointed"
          description="Designate trusted family members, legal counsel, or executors. Appointees can be linked to confidential assets via inheritance policies."
          icon={Users}
          actionText="Appoint first nominee"
          onAction={handleOpenAdd}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((nominee) => {
            const isActive = nominee.status === "ACTIVE";
            return (
              <article
                key={nominee._id}
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-xl p-5 transition-colors duration-150 flex flex-col justify-between"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <Badge status="seal">{nominee.relationship}</Badge>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(nominee)}
                        aria-label={`Edit details for ${nominee.name}`}
                        title="Edit nominee"
                        className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setDeleteNomineeId(nominee._id);
                        }}
                        aria-label={`Revoke appointment for ${nominee.name}`}
                        title="Revoke appointment"
                        className="p-1.5 text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-tint)] rounded-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {nominee.name}
                  </h3>

                  <div className="mt-2 flex items-center gap-2 text-xs text-[var(--text-secondary)] truncate">
                    <Mail className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    <span className="truncate">{nominee.email}</span>
                  </div>
                </div>

                <div className="border-t border-[var(--border-subtle)] mt-5 pt-3.5 flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--text-secondary)] inline-flex items-center gap-1.5">
                    {isActive ? (
                      <UserCheck className="w-3.5 h-3.5 text-[var(--status-success)] shrink-0" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-[var(--status-warning)] shrink-0" />
                    )}
                    <span>{isActive ? "Verified" : "Pending verification"}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => {
                          setResendError(null);
                          setResendNominee(nominee);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary-ink)] hover:underline cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        <span>Resend</span>
                      </button>
                    )}
                    <Badge status={isActive ? "active" : "pending"} dot>
                      {nominee.status}
                    </Badge>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isOpen}
        onClose={handleCloseModal}
        title={editingNominee ? "Modify nominee details" : "Appoint trusted nominee"}
        size="md"
        error={modalError}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nominee full name"
            id="name"
            placeholder="e.g. Sarah Jenkins"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={formErrors.name}
            required
          />

          <Input
            label="Email address"
            id="email"
            type="email"
            placeholder="sarah@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={formErrors.email}
            helperText={
              editingNominee
                ? "Email cannot be altered once appointed to protect identity integrity."
                : "Must match the email address the nominee uses to verify or register."
            }
            required
            disabled={!!editingNominee}
          />

          <Input
            label="Relationship or role"
            id="relationship"
            placeholder="e.g. Spouse, Executor, Estate Attorney"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            error={formErrors.relationship}
            required
          />

          {!editingNominee && (
            <div className="p-3.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--text-secondary)] leading-relaxed">
              If this nominee already holds a registered LegacyVault account with this email, their status transitions to <strong className="text-[var(--text-primary)]">ACTIVE</strong> upon verification.
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-4 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {editingNominee ? "Update nominee" : "Appoint nominee"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteNomineeId}
        onClose={() => {
          setDeleteNomineeId(null);
          setDeleteError(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Revoke nominee appointment?"
        message="This removes the nominee from your designated successors list. They will no longer be eligible to claim assets linked through inheritance policies."
        confirmText="Revoke nominee"
        loading={loading}
        error={deleteError}
      />

      {/* Resend Verification Confirmation */}
      <ConfirmDialog
        isOpen={!!resendNominee}
        onClose={() => {
          setResendNominee(null);
          setResendError(null);
        }}
        onConfirm={handleResendConfirm}
        title="Resend verification email?"
        message={`Send a new verification link to ${resendNominee?.email}? Any previous verification link will be invalidated.`}
        confirmText="Resend email"
        variant="primary"
        loading={loading}
        error={resendError}
      />
    </div>
  );
};

export default Nominees;
