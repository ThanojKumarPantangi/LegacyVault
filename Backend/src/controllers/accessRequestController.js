import { asyncHandler } from "../utils/asyncHandler.js";
import { AccessRequest } from "../models/AccessRequest.js";
import { serializeUserAccessRequest } from "../utils/serializers.js";

// Manual access requests are deprecated and handled automatically by the inactivity workflow.

export const getAccessRequests = asyncHandler(async (req, res) => {
  const filter = req.user.role === "USER" ? { ownerId: req.user._id } : {};

  const requests = await AccessRequest.find(filter)
    .populate({ path: "nomineeId", select: "name" })
    .populate({ path: "assetId", select: "title" })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: requests.map(serializeUserAccessRequest),
  });
});
