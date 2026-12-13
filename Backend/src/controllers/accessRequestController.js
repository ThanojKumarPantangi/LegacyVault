import { asyncHandler } from "../utils/asyncHandler.js";
import { AccessRequest } from "../models/AccessRequest.js";
import { Nominee } from "../models/Nominee.js";

// Manual access requests are deprecated and handled automatically by the inactivity workflow.

export const getAccessRequests = asyncHandler(async (req, res) => {
  let filter = {};

  if (req.user.role === "USER") {
    // Owner sees requests targeting their assets
    filter = { ownerId: req.user._id };
  } else if (req.user.role === "NOMINEE") {
    // Nominee sees requests they have submitted
    const nomineeProfiles = await Nominee.find({ nomineeUserId: req.user._id });
    const nomineeIds = nomineeProfiles.map((n) => n._id);
    filter = { nomineeId: { $in: nomineeIds } };
  } else {
    // Admin sees all (though admins should use /api/admin/access-requests, we support general listing)
    filter = {};
  }

  const requests = await AccessRequest.find(filter)
    .populate({ path: "ownerId", select: "name email" })
    .populate({ path: "nomineeId", select: "name email relationship" })
    .populate({ path: "assetId", select: "title category description" })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: requests,
  });
});
