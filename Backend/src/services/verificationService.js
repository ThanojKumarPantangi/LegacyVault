import crypto from "crypto";
import { User } from "../models/User.js";
import { Policy } from "../models/Policy.js";
import { Nominee } from "../models/Nominee.js";
import { Asset } from "../models/Asset.js";
import { VerificationCase } from "../models/VerificationCase.js";
import { AccessRequest } from "../models/AccessRequest.js";
import { decrypt, decryptBuffer } from "./encryptionService.js";
import { getFile } from "./storageService.js";
import { serializeAssetDetail } from "../utils/serializers.js";
import {
  sendOwnerAvailabilityCheck,
  sendNomineeAvailabilityCheck,
  sendNomineeOwnerAvailableNotification,
  sendReleasedAssetsEmail,
  sendOwnerAssetsReleasedEmail,
} from "./notificationService.js";
import { logAuditEvent } from "./auditService.js";

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

/**
 * Idempotently authorize assets assigned to a nominee inside a policy.
 * VerificationService automatically creates/updates this record internally.
 */
export const authorizeAssetReleaseForCase = async (vCase) => {
  try {
    const policy = await Policy.findById(vCase.policyId).populate("nomineeId ownerId");
    if (!policy) return;

    // Strict validation: Nominee must exist, be ACTIVE, verified, and belong to the correct owner
    const nominee = await Nominee.findById(vCase.nomineeId);
    if (
      !nominee ||
      nominee.status !== "ACTIVE" ||
      nominee.emailVerified !== true ||
      nominee.ownerId.toString() !== vCase.ownerId.toString()
    ) {
      console.warn(`[AUTHORIZATION DENIED] Nominee ${vCase.nomineeId} is not active, verified, or does not belong to owner ${vCase.ownerId}`);
      return;
    }

    const assets = policy.assets || [];
    let allSucceeded = true;

    for (const assetId of assets) {
      // Validate asset exists and belongs to the owner
      const asset = await Asset.findOne({ _id: assetId, ownerId: vCase.ownerId });
      if (!asset) {
        allSucceeded = false;
        console.warn(`[AUTHORIZATION FAILED] Asset ${assetId} not found or does not belong to owner ${vCase.ownerId}`);
        continue;
      }

      // Idempotently upsert/approve the AccessRequest matching case, nominee, and asset
      try {
        await AccessRequest.findOneAndUpdate(
          {
            verificationCaseId: vCase._id,
            nomineeId: vCase.nomineeId,
            assetId: assetId
          },
          {
            $setOnInsert: {
              ownerId: vCase.ownerId,
              verificationCaseId: vCase._id,
              nomineeId: vCase.nomineeId,
              assetId: assetId,
            },
            $set: {
              status: "APPROVED"
            }
          },
          { upsert: true, returnDocument: "after", runValidators: true }
        );
      } catch (dbErr) {
        allSucceeded = false;
        console.error("Database error during AccessRequest upsert:", dbErr.message);
      }
    }

    // Only transition and notify if authorization succeeded for ALL assets
    if (allSucceeded && assets.length > 0) {
      // 1. Generate release token and send link email (no attachments)
      let emailSentAt = vCase.releaseNotificationSentAt || null;
      let releaseTokenHash = vCase.releaseTokenHash || null;

      if (!emailSentAt && policy.nomineeId) {
        try {
          const rawReleaseToken = crypto.randomBytes(32).toString("hex");
          releaseTokenHash = hashToken(rawReleaseToken);
          const releaseUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/released-inheritance?token=${rawReleaseToken}`;
          await sendReleasedAssetsEmail(policy.nomineeId.email, policy.nomineeId.name, releaseUrl);
          emailSentAt = new Date();

          if (policy.ownerId?.email) {
            try {
              const ownerReleasedUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/user/access-requests`;
              await sendOwnerAssetsReleasedEmail(
                policy.ownerId.email,
                policy.ownerId.name,
                policy.nomineeId.name,
                ownerReleasedUrl
              );
            } catch (ownerEmailErr) {
              console.error("Failed to send owner release notification:", ownerEmailErr.message);
            }
          }
        } catch (emailErr) {
          console.error("Failed to send release email:", emailErr.message);
          // Do not transition to RELEASED and return early to allow retry on next run
          return;
        }
      }

      // 2. Transition from ASSET_RELEASE_AUTHORIZED to RELEASED conditionally
      const finalizedCase = await VerificationCase.findOneAndUpdate(
        { _id: vCase._id, status: "ASSET_RELEASE_AUTHORIZED" },
        {
          $set: {
            status: "RELEASED",
            completedAt: new Date(),
            releaseNotificationSentAt: emailSentAt,
            releaseTokenHash,
          },
          $unset: {
            ownerTokenHash: 1,
            ownerResponseDeadline: 1,
            nomineeTokenHash: 1,
            nomineeResponseDeadline: 1
          }
        },
        { returnDocument: "after" }
      );

      if (finalizedCase) {
        await logAuditEvent({
          action: "ASSET_RELEASE_AUTHORIZED",
          resourceType: "VerificationCase",
          resourceId: vCase._id,
          metadata: { nomineeId: vCase.nomineeId }
        });

        // Mark policy as COMPLETED to prevent any future inactivity triggers
        policy.status = "COMPLETED";
        await policy.save();

        await logAuditEvent({
          action: "POLICY_COMPLETED",
          resourceType: "Policy",
          resourceId: policy._id,
          metadata: { ownerId: vCase.ownerId }
        });
      }
    }
  } catch (err) {
    console.error("[AUTHORIZATION EXCEPTION]:", err.message);
  }
};

/**
 * Scheduled job logic checking user inactivity.
 * Supports running for all active policies or a single owner (simulation).
 */
export const processInactiveUsers = async (ownerId = null) => {
  let triggeredCount = 0;

  // 1. Scan policies where status is "ACTIVE"
  const policiesQuery = ownerId ? { ownerId, status: "ACTIVE" } : { status: "ACTIVE" };
  const policies = await Policy.find(policiesQuery).populate("nomineeId");

  for (const policy of policies) {
    const nominee = policy.nomineeId;
    // Strictly verify that nominee is ACTIVE and email verified before triggering workflow
    if (!nominee || nominee.status !== "ACTIVE" || nominee.emailVerified !== true) {
      continue;
    }

    const owner = await User.findOne({ _id: policy.ownerId, role: "USER" });
    if (!owner) continue;

    const inactivityDays = policy.inactivityDays || 30;
    const timeDiffMs = Date.now() - new Date(owner.lastActiveAt).getTime();
    const timeDiffDays = timeDiffMs / (1000 * 60 * 60 * 24);

    if (timeDiffDays >= inactivityDays) {
      // Check if an active case exists for this policy.
      const existingCase = await VerificationCase.findOne({
        policyId: policy._id,
        status: { $in: ["OWNER_CONFIRMATION_PENDING", "NOMINEE_CONFIRMATION_PENDING", "ASSET_RELEASE_AUTHORIZED"] }
      });

      if (!existingCase) {
        // Trigger new verification case
        const rawOwnerToken = crypto.randomBytes(32).toString("hex");
        const ownerTokenHash = hashToken(rawOwnerToken);
        const ownerResponseDays = policy.ownerResponseDays || 3;
        const ownerResponseDeadline = new Date(Date.now() + ownerResponseDays * 24 * 60 * 60 * 1000);

        const vCase = new VerificationCase({
          ownerId: owner._id,
          policyId: policy._id,
          nomineeId: nominee._id,
          status: "OWNER_CONFIRMATION_PENDING",
          ownerTokenHash,
          ownerResponseDeadline,
          metadata: {
            inactivityDays,
            lastActiveAt: owner.lastActiveAt,
          }
        });

        try {
          await vCase.save();
          triggeredCount++;

          await logAuditEvent({
            action: "INACTIVITY_DETECTED",
            resourceType: "VerificationCase",
            resourceId: vCase._id,
            metadata: { ownerId: owner._id, policyId: policy._id }
          });

          // Send availability email only to owner
          const respondUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/verify-respond?token=${rawOwnerToken}&type=owner`;
          await sendOwnerAvailabilityCheck(owner.email, owner.name, respondUrl);
          vCase.ownerAvailabilityEmailSentAt = new Date();
          await vCase.save();

          await logAuditEvent({
            action: "OWNER_AVAILABILITY_EMAIL_SENT",
            resourceType: "VerificationCase",
            resourceId: vCase._id,
            metadata: { ownerId: owner._id }
          });
        } catch (saveErr) {
          console.error("Failed to start owner verification:", saveErr.message);
        }
      } else if (
        existingCase.status === "OWNER_CONFIRMATION_PENDING" &&
        existingCase.ownerResponseDeadline &&
        existingCase.ownerResponseDeadline > new Date()
      ) {
        const REMINDER_INTERVAL_MS = 24 * 60 * 60 * 1000;
        const lastSent = existingCase.ownerAvailabilityEmailSentAt
          ? new Date(existingCase.ownerAvailabilityEmailSentAt).getTime()
          : 0;

        if (Date.now() - lastSent >= REMINDER_INTERVAL_MS) {
          try {
            const rawOwnerToken = crypto.randomBytes(32).toString("hex");
            existingCase.ownerTokenHash = hashToken(rawOwnerToken);
            existingCase.ownerAvailabilityEmailSentAt = new Date();
            await existingCase.save();

            const respondUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/verify-respond?token=${rawOwnerToken}&type=owner`;
            await sendOwnerAvailabilityCheck(owner.email, owner.name, respondUrl);

            await logAuditEvent({
              action: "OWNER_AVAILABILITY_REMINDER_SENT",
              resourceType: "VerificationCase",
              resourceId: existingCase._id,
              metadata: { ownerId: owner._id },
            });
          } catch (reminderErr) {
            console.error("Failed to send owner availability reminder:", reminderErr.message);
          }
        }
      }
    }
  }

  // 2. Process active cases that need transitions
  // A. Check Owner Response Deadlines
  const ownerPendingQuery = ownerId
    ? { ownerId, status: "OWNER_CONFIRMATION_PENDING", ownerResponseDeadline: { $lte: new Date() } }
    : { status: "OWNER_CONFIRMATION_PENDING", ownerResponseDeadline: { $lte: new Date() } };
  const ownerPendingCases = await VerificationCase.find(ownerPendingQuery);

  for (const vCase of ownerPendingCases) {
    const policy = await Policy.findById(vCase.policyId).populate("nomineeId ownerId");
    if (!policy) continue;

    const nominee = policy.nomineeId;
    if (!nominee) continue;

    const rawNomineeToken = crypto.randomBytes(32).toString("hex");
    const nomineeTokenHash = hashToken(rawNomineeToken);
    const nomineeResponseDays = policy.nomineeResponseDays || 7;
    const nomineeResponseDeadline = new Date(Date.now() + nomineeResponseDays * 24 * 60 * 60 * 1000);

    // Atomically transition status using previous state validation
    const updatedCase = await VerificationCase.findOneAndUpdate(
      { _id: vCase._id, status: "OWNER_CONFIRMATION_PENDING" },
      {
        $set: {
          status: "NOMINEE_CONFIRMATION_PENDING",
          nomineeTokenHash,
          nomineeResponseDeadline,
        },
        $unset: {
          ownerTokenHash: 1,
          ownerResponseDeadline: 1,
        }
      },
      { returnDocument: "after" }
    );

    if (updatedCase) {
      await logAuditEvent({
        action: "OWNER_RESPONSE_EXPIRED",
        resourceType: "VerificationCase",
        resourceId: vCase._id,
        metadata: { ownerId: vCase.ownerId }
      });

      // Send generic availability email to nominee
      try {
        const checkUrlAvailable = `${process.env.CLIENT_URL || "http://localhost:5173"}/verify-respond?token=${rawNomineeToken}&type=nominee&choice=available`;
        const checkUrlUnavailable = `${process.env.CLIENT_URL || "http://localhost:5173"}/verify-respond?token=${rawNomineeToken}&type=nominee&choice=unavailable`;

        await sendNomineeAvailabilityCheck(
          nominee.email,
          nominee.name,
          checkUrlAvailable,
          checkUrlUnavailable
        );
        updatedCase.nomineeAvailabilityEmailSentAt = new Date();
        await updatedCase.save();

        await logAuditEvent({
          action: "NOMINEE_AVAILABILITY_EMAIL_SENT",
          resourceType: "VerificationCase",
          resourceId: vCase._id,
          metadata: { nomineeId: nominee._id }
        });
      } catch (emailErr) {
        console.error("Failed to send nominee check email:", emailErr.message);
      }
    }
  }

  // B. Check Nominee Response Deadlines (Timeout escalation)
  const nomineePendingQuery = ownerId
    ? { ownerId, status: "NOMINEE_CONFIRMATION_PENDING", nomineeResponseDeadline: { $lte: new Date() } }
    : { status: "NOMINEE_CONFIRMATION_PENDING", nomineeResponseDeadline: { $lte: new Date() } };
  const nomineePendingCases = await VerificationCase.find(nomineePendingQuery);

  for (const vCase of nomineePendingCases) {
    // Atomically transition status from NOMINEE_CONFIRMATION_PENDING to ASSET_RELEASE_AUTHORIZED
    const updatedCase = await VerificationCase.findOneAndUpdate(
      { _id: vCase._id, status: "NOMINEE_CONFIRMATION_PENDING" },
      {
        $set: {
          status: "ASSET_RELEASE_AUTHORIZED",
        },
        $unset: {
          nomineeTokenHash: 1,
          nomineeResponseDeadline: 1,
        }
      },
      { returnDocument: "after" }
    );

    if (updatedCase) {
      await logAuditEvent({
        action: "NOMINEE_RESPONSE_EXPIRED",
        resourceType: "VerificationCase",
        resourceId: vCase._id,
        metadata: { nomineeId: vCase.nomineeId }
      });

      // Authorize release of assigned assets
      await authorizeAssetReleaseForCase(updatedCase);
    }
  }

  // C. Retry ASSET_RELEASE_AUTHORIZED cases (retries failed releases)
  const authorizedQuery = ownerId
    ? { ownerId, status: "ASSET_RELEASE_AUTHORIZED" }
    : { status: "ASSET_RELEASE_AUTHORIZED" };
  const authorizedCases = await VerificationCase.find(authorizedQuery);

  for (const vCase of authorizedCases) {
    await authorizeAssetReleaseForCase(vCase);
  }

  // D. Send 24-hour reminder emails for active NOMINEE_CONFIRMATION_PENDING cases
  const activeNomineeQuery = ownerId
    ? { ownerId, status: "NOMINEE_CONFIRMATION_PENDING", nomineeResponseDeadline: { $gt: new Date() } }
    : { status: "NOMINEE_CONFIRMATION_PENDING", nomineeResponseDeadline: { $gt: new Date() } };
  const activeNomineeCases = await VerificationCase.find(activeNomineeQuery);

  const REMINDER_INTERVAL_MS = 24 * 60 * 60 * 1000;
  for (const vCase of activeNomineeCases) {
    const lastSent = vCase.nomineeAvailabilityEmailSentAt
      ? new Date(vCase.nomineeAvailabilityEmailSentAt).getTime()
      : 0;
    if (Date.now() - lastSent < REMINDER_INTERVAL_MS) continue;

    try {
      const nominee = await Nominee.findById(vCase.nomineeId);
      if (!nominee || nominee.status !== "ACTIVE" || !nominee.emailVerified) continue;

      const rawNomineeToken = crypto.randomBytes(32).toString("hex");
      vCase.nomineeTokenHash = hashToken(rawNomineeToken);
      vCase.nomineeAvailabilityEmailSentAt = new Date();
      await vCase.save();

      const availableUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/verify-respond?token=${rawNomineeToken}&type=nominee&choice=available`;
      const unavailableUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/verify-respond?token=${rawNomineeToken}&type=nominee&choice=unavailable`;
      await sendNomineeAvailabilityCheck(nominee.email, nominee.name, availableUrl, unavailableUrl);

      await logAuditEvent({
        action: "NOMINEE_AVAILABILITY_REMINDER_SENT",
        resourceType: "VerificationCase",
        resourceId: vCase._id,
        metadata: { nomineeId: nominee._id },
      });
    } catch (reminderErr) {
      console.error("Failed to send nominee availability reminder:", reminderErr.message);
    }
  }

  return { processed: policies.length, triggered: triggeredCount };
};

/**
 * Handle Owner Availability Check response (Link callback)
 */
export const respondOwnerAvailability = async (token) => {
  const tokenHash = hashToken(token);

  // Find verification case and check it's in expected previous state
  const vCase = await VerificationCase.findOne({
    ownerTokenHash: tokenHash,
    status: "OWNER_CONFIRMATION_PENDING"
  });

  if (!vCase) {
    const checkCase = await VerificationCase.findOne({ ownerTokenHash: tokenHash });
    if (checkCase && checkCase.ownerResponseDeadline && checkCase.ownerResponseDeadline <= new Date()) {
      const err = new Error("Availability confirmation link has expired.");
      err.statusCode = 400;
      err.errorCode = "LINK_EXPIRED";
      throw err;
    }
    const err = new Error("Invalid or expired response token.");
    err.statusCode = 400;
    err.errorCode = "INVALID_TOKEN";
    throw err;
  }

  if (vCase.ownerResponseDeadline && vCase.ownerResponseDeadline <= new Date()) {
    const err = new Error("Availability confirmation link has expired.");
    err.statusCode = 400;
    err.errorCode = "LINK_EXPIRED";
    throw err;
  }

  // Atomically update state
  const updatedCase = await VerificationCase.findOneAndUpdate(
    { _id: vCase._id, status: "OWNER_CONFIRMATION_PENDING" },
    {
      $set: {
        status: "OWNER_AVAILABLE",
        completedAt: new Date()
      },
      $unset: {
        ownerTokenHash: 1,
        ownerResponseDeadline: 1,
        nomineeTokenHash: 1,
        nomineeResponseDeadline: 1
      }
    },
    { returnDocument: "after" }
  );

  if (!updatedCase) {
    const err = new Error("Transition failed. Already updated or race condition.");
    err.statusCode = 400;
    throw err;
  }

  await User.updateOne(
    { _id: updatedCase.ownerId },
    { $set: { lastActiveAt: new Date() } }
  );

  await logAuditEvent({
    action: "OWNER_AVAILABILITY_RESPONDED",
    resourceType: "VerificationCase",
    resourceId: updatedCase._id,
    metadata: { ownerId: updatedCase.ownerId, method: "LINK", response: "AVAILABLE" }
  });

  return {
    message: "You have confirmed that you are available. Your account activity has been refreshed."
  };
};

/**
 * Handle Nominee Availability Check response (Link callback)
 */
export const respondNomineeAvailability = async (token, choice) => {
  if (choice !== "available" && choice !== "unavailable") {
    const err = new Error("Invalid choice response.");
    err.statusCode = 400;
    throw err;
  }

  const tokenHash = hashToken(token);

  // Find verification case and check it's in expected previous state
  const vCase = await VerificationCase.findOne({
    nomineeTokenHash: tokenHash,
    status: "NOMINEE_CONFIRMATION_PENDING"
  });

  if (!vCase) {
    const checkCase = await VerificationCase.findOne({ nomineeTokenHash: tokenHash });
    if (checkCase && checkCase.nomineeResponseDeadline && checkCase.nomineeResponseDeadline <= new Date()) {
      const err = new Error("Response deadline has expired.");
      err.statusCode = 400;
      err.errorCode = "LINK_EXPIRED";
      throw err;
    }
    const err = new Error("Invalid or expired response token.");
    err.statusCode = 400;
    err.errorCode = "INVALID_TOKEN";
    throw err;
  }

  if (vCase.nomineeResponseDeadline && vCase.nomineeResponseDeadline <= new Date()) {
    const err = new Error("Response deadline has expired.");
    err.statusCode = 400;
    err.errorCode = "LINK_EXPIRED";
    throw err;
  }

  const policy = await Policy.findById(vCase.policyId).populate("ownerId nomineeId");
  if (!policy) {
    const err = new Error("Associated policy not found.");
    err.statusCode = 404;
    err.errorCode = "POLICY_NOT_FOUND";
    throw err;
  }

  if (choice === "available") {
    // Nominee says owner is available
    const updatedCase = await VerificationCase.findOneAndUpdate(
      { _id: vCase._id, status: "NOMINEE_CONFIRMATION_PENDING" },
      {
        $set: {
          status: "NOMINEE_OWNER_AVAILABLE",
          completedAt: new Date()
        },
        $unset: {
          ownerTokenHash: 1,
          ownerResponseDeadline: 1,
          nomineeTokenHash: 1,
          nomineeResponseDeadline: 1
        }
      },
      { returnDocument: "after" }
    );

    if (!updatedCase) {
      const err = new Error("Transition failed. Already updated or race condition.");
      err.statusCode = 400;
      throw err;
    }

    await User.updateOne(
      { _id: updatedCase.ownerId },
      { $set: { lastActiveAt: new Date() } }
    );

    await logAuditEvent({
      action: "NOMINEE_AVAILABILITY_RESPONDED",
      resourceType: "VerificationCase",
      resourceId: updatedCase._id,
      metadata: { nomineeId: updatedCase.nomineeId, choice: "AVAILABLE" }
    });

    try {
      await sendNomineeOwnerAvailableNotification(policy.nomineeId.email, policy.nomineeId.name, policy.ownerId.name);
    } catch (emailErr) {
      console.error("Failed to send nominee notification:", emailErr.message);
    }

    return {
      message: "Response recorded. Please ask the owner to log in to LegacyVault."
    };
  } else {
    // Nominee says owner is not available
    const updatedCase = await VerificationCase.findOneAndUpdate(
      { _id: vCase._id, status: "NOMINEE_CONFIRMATION_PENDING" },
      {
        $set: {
          status: "ASSET_RELEASE_AUTHORIZED"
        },
        $unset: {
          nomineeTokenHash: 1,
          nomineeResponseDeadline: 1
        }
      },
      { returnDocument: "after" }
    );

    if (!updatedCase) {
      const err = new Error("Transition failed. Already updated or race condition.");
      err.statusCode = 400;
      throw err;
    }

    await logAuditEvent({
      action: "NOMINEE_AVAILABILITY_RESPONDED",
      resourceType: "VerificationCase",
      resourceId: updatedCase._id,
      metadata: { nomineeId: updatedCase.nomineeId, choice: "NOT_AVAILABLE" }
    });

    // Authorize assets release
    await authorizeAssetReleaseForCase(updatedCase);

    return {
      message: "Response recorded. Authorized assets are now available."
    };
  }
};

/**
 * Reusable logic to get and decrypt an asset's file.
 */
export const getDecryptedAssetFile = async (asset) => {
  if (!asset.fileMetadata || !asset.fileMetadata.filename) {
    const err = new Error("No file associated with this asset");
    err.statusCode = 404;
    err.errorCode = "FILE_NOT_FOUND";
    throw err;
  }

  // Get encrypted file from Supabase Storage
  const encryptedBuffer = await getFile(asset.fileMetadata.filename);

  // Decrypt file in backend
  const decryptedBuffer = decryptBuffer(
    encryptedBuffer,
    asset.fileMetadata.iv,
    asset.fileMetadata.tag
  );

  return {
    buffer: decryptedBuffer,
    originalName: asset.fileMetadata.originalName,
    mimeType: asset.fileMetadata.mimeType,
  };
};

/**
 * Validates a release access token and returns its associated case, policy, nominee, and owner.
 */
const validateReleaseTokenCase = async (token) => {
  if (!token) {
    const err = new Error("Release token is required.");
    err.statusCode = 400;
    err.errorCode = "MISSING_TOKEN";
    throw err;
  }

  const tokenHash = hashToken(token);
  const vCase = await VerificationCase.findOne({
    releaseTokenHash: tokenHash,
    status: "RELEASED",
  });

  if (!vCase) {
    const err = new Error("Invalid or expired release link.");
    err.statusCode = 403;
    err.errorCode = "INVALID_RELEASE_TOKEN";
    throw err;
  }

  const [nominee, policy, owner] = await Promise.all([
    Nominee.findById(vCase.nomineeId),
    Policy.findById(vCase.policyId),
    User.findById(vCase.ownerId).select("name email"),
  ]);

  if (
    !nominee ||
    nominee.status !== "ACTIVE" ||
    nominee.emailVerified !== true ||
    nominee.ownerId.toString() !== vCase.ownerId.toString()
  ) {
    const err = new Error("Access denied. Nominee is no longer authorized.");
    err.statusCode = 403;
    err.errorCode = "ACCESS_DENIED";
    throw err;
  }

  if (!policy) {
    const err = new Error("Associated inheritance policy not found.");
    err.statusCode = 404;
    err.errorCode = "POLICY_NOT_FOUND";
    throw err;
  }

  return { vCase, policy, nominee, owner };
};

/**
 * Retrieves decrypted released assets for a nominee via their release link token.
 */
export const getReleasedInheritanceByToken = async (token) => {
  const { vCase, policy, nominee, owner } = await validateReleaseTokenCase(token);

  const decryptedAssets = [];
  for (const assetId of policy.assets || []) {
    const asset = await Asset.findOne({ _id: assetId, ownerId: vCase.ownerId });
    if (!asset) continue;

    const assetObj = asset.toObject();
    if (assetObj.encryptedData?.ciphertext) {
      assetObj.sensitiveData = decrypt(
        assetObj.encryptedData.ciphertext,
        assetObj.encryptedData.iv,
        assetObj.encryptedData.tag
      );
    }

    const request = await AccessRequest.findOne({
      verificationCaseId: vCase._id,
      nomineeId: nominee._id,
      assetId: asset._id,
      status: "APPROVED",
    });

    if (request) {
      request.status = "RELEASED";
      request.releasedAt = new Date();
      await request.save();

      await logAuditEvent({
        action: "ASSET_RELEASED",
        resourceType: "Asset",
        resourceId: asset._id,
        metadata: {
          nomineeId: nominee._id,
          accessRequestId: request._id,
        },
      });
    }

    decryptedAssets.push(serializeAssetDetail(assetObj));
  }

  return {
    ownerName: owner?.name || "Vault Owner",
    nomineeName: nominee.name,
    relationship: nominee.relationship,
    releasedAt: vCase.completedAt,
    assets: decryptedAssets,
  };
};

/**
 * Downloads a decrypted asset file via the nominee's release link token.
 */
export const downloadReleasedFileByToken = async (token, assetId) => {
  const { vCase, policy, nominee } = await validateReleaseTokenCase(token);

  const isAssigned = (policy.assets || []).some(
    (id) => id.toString() === assetId.toString()
  );
  if (!isAssigned) {
    const err = new Error("Access denied. Asset is not part of this inheritance.");
    err.statusCode = 403;
    err.errorCode = "ACCESS_DENIED";
    throw err;
  }

  const asset = await Asset.findOne({ _id: assetId, ownerId: vCase.ownerId });
  if (!asset) {
    const err = new Error("Asset not found.");
    err.statusCode = 404;
    err.errorCode = "ASSET_NOT_FOUND";
    throw err;
  }

  const fileData = await getDecryptedAssetFile(asset);

  await logAuditEvent({
    action: "ASSET_DOWNLOADED",
    resourceType: "Asset",
    resourceId: asset._id,
    metadata: { nomineeId: nominee._id, via: "RELEASE_LINK" },
  });

  return fileData;
};

/**
 * Self-service: Resends fresh release link(s) to a nominee's email for any RELEASED cases.
 */
export const resendReleaseLinkByEmail = async (email) => {
  const normalizedEmail = typeof email === "string" ? email.toLowerCase().trim() : "";
  if (!normalizedEmail) {
    const err = new Error("Email address is required.");
    err.statusCode = 400;
    err.errorCode = "INVALID_EMAIL";
    throw err;
  }

  const nominees = await Nominee.find({
    email: normalizedEmail,
    status: "ACTIVE",
    emailVerified: true,
  });

  if (nominees.length > 0) {
    const nomineeById = new Map(nominees.map((n) => [n._id.toString(), n]));
    const releasedCases = await VerificationCase.find({
      nomineeId: { $in: nominees.map((n) => n._id) },
      status: "RELEASED",
    });

    for (const vCase of releasedCases) {
      const nominee = nomineeById.get(vCase.nomineeId.toString());
      if (!nominee) continue;

      const rawReleaseToken = crypto.randomBytes(32).toString("hex");
      vCase.releaseTokenHash = hashToken(rawReleaseToken);
      vCase.releaseNotificationSentAt = new Date();
      await vCase.save();

      const releaseUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/released-inheritance?token=${rawReleaseToken}`;
      await sendReleasedAssetsEmail(nominee.email, nominee.name, releaseUrl);

      await logAuditEvent({
        action: "RELEASE_LINK_RESENT",
        resourceType: "VerificationCase",
        resourceId: vCase._id,
        metadata: { nomineeId: nominee._id, method: "SELF_SERVICE" },
      });
    }
  }

  return {
    message:
      "If released inheritance records exist for this email, a fresh access link has been sent.",
  };
};

/**
 * Admin: Resends a fresh release link for a specific AccessRequest's VerificationCase.
 */
export const resendReleaseLinkForAdmin = async (accessRequestId, adminId) => {
  const request = await AccessRequest.findById(accessRequestId);
  if (!request) {
    const err = new Error("Release record not found.");
    err.statusCode = 404;
    err.errorCode = "REQUEST_NOT_FOUND";
    throw err;
  }

  const vCase = await VerificationCase.findOne({
    _id: request.verificationCaseId,
    status: "RELEASED",
  });
  if (!vCase) {
    const err = new Error("Assets for this case have not been finalized for release yet.");
    err.statusCode = 400;
    err.errorCode = "CASE_NOT_RELEASED";
    throw err;
  }

  const nominee = await Nominee.findById(vCase.nomineeId);
  if (!nominee || nominee.status !== "ACTIVE" || !nominee.emailVerified) {
    const err = new Error("Nominee is not active or email-verified.");
    err.statusCode = 400;
    err.errorCode = "NOMINEE_NOT_ACTIVE";
    throw err;
  }

  const rawReleaseToken = crypto.randomBytes(32).toString("hex");
  vCase.releaseTokenHash = hashToken(rawReleaseToken);
  vCase.releaseNotificationSentAt = new Date();
  await vCase.save();

  const releaseUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/released-inheritance?token=${rawReleaseToken}`;
  await sendReleasedAssetsEmail(nominee.email, nominee.name, releaseUrl);

  await logAuditEvent({
    actorId: adminId,
    action: "RELEASE_LINK_RESENT",
    resourceType: "VerificationCase",
    resourceId: vCase._id,
    metadata: { nomineeId: nominee._id, method: "ADMIN" },
  });

  return {
    message: `Release link resent to ${nominee.email}.`,
  };
};

/**
 * Admin: Retrieve paginated automated inheritance access claims across the platform.
 */
export const getAccessRequestsForAdmin = async ({ page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [requests, total] = await Promise.all([
    AccessRequest.find()
      .populate({ path: "ownerId", select: "name email" })
      .populate({ path: "nomineeId", select: "name email relationship" })
      .populate({ path: "assetId", select: "title category description" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AccessRequest.countDocuments(),
  ]);

  return {
    requests,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};