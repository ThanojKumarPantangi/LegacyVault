import { asyncHandler } from "../utils/asyncHandler.js";
import { VerificationCase } from "../models/VerificationCase.js";
import { serializeUserAccessRequest } from "../utils/serializers.js";

export const getAccessRequests = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === "USER"
      ? { ownerId: req.user._id, status: "RELEASED" }
      : { status: "RELEASED" };

  const cases = await VerificationCase.find(filter)
    .populate({ path: "nomineeId", select: "name" })
    .populate({
      path: "policyId",
      select: "assets",
      populate: { path: "assets", select: "title" },
    })
    .sort({ completedAt: -1, createdAt: -1 });

  const requests = [];
  for (const vCase of cases) {
    const assets = vCase.policyId?.assets || [];
    for (const asset of assets) {
      requests.push({
        _id: `${vCase._id}_${asset._id}`,
        status: "RELEASED",
        requestedAt: vCase.triggeredAt,
        releasedAt: vCase.completedAt,
        nomineeId: vCase.nomineeId,
        assetId: asset,
      });
    }
  }

  res.status(200).json({
    success: true,
    data: requests.map(serializeUserAccessRequest),
  });
});
