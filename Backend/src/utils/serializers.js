const pickId = (doc) => (doc && doc._id ? doc._id : doc);

export const serializeUser = (user) => {
  if (!user) return null;
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    lastActiveAt: user.lastActiveAt,
    createdAt: user.createdAt,
  };
};

const serializeFileMetadata = (fileMetadata) => {
  if (!fileMetadata || !fileMetadata.originalName) return undefined;
  return {
    originalName: fileMetadata.originalName,
    mimeType: fileMetadata.mimeType,
    size: fileMetadata.size,
  };
};

export const serializeAssetSummary = (asset) => {
  if (!asset) return null;
  const serialized = {
    _id: asset._id,
    title: asset.title,
    category: asset.category,
    description: asset.description,
    status: asset.status,
    createdAt: asset.createdAt,
  };
  const fileMeta = serializeFileMetadata(asset.fileMetadata);
  if (fileMeta) {
    serialized.fileMetadata = fileMeta;
  }
  return serialized;
};

export const serializeAssetDetail = (asset) => {
  if (!asset) return null;
  const serialized = serializeAssetSummary(asset);
  if (asset.sensitiveData !== undefined) {
    serialized.sensitiveData = asset.sensitiveData;
  }
  return serialized;
};

export const serializeNominee = (nominee) => {
  if (!nominee) return null;
  return {
    _id: nominee._id,
    name: nominee.name,
    email: nominee.email,
    relationship: nominee.relationship,
    status: nominee.status,
  };
};

export const serializePolicy = (policy) => {
  if (!policy) return null;
  return {
    _id: policy._id,
    status: policy.status,
    inactivityDays: policy.inactivityDays,
    ownerResponseDays: policy.ownerResponseDays,
    nomineeResponseDays: policy.nomineeResponseDays,
    nomineeId:
      policy.nomineeId && typeof policy.nomineeId === "object" && policy.nomineeId._id
        ? {
            _id: policy.nomineeId._id,
            name: policy.nomineeId.name,
            relationship: policy.nomineeId.relationship,
          }
        : pickId(policy.nomineeId),
    assets: Array.isArray(policy.assets)
      ? policy.assets.map((asset) =>
          asset && typeof asset === "object" && asset._id
            ? { _id: asset._id, title: asset.title }
            : asset
        )
      : [],
  };
};

export const serializeUserAccessRequest = (req) => {
  if (!req) return null;
  return {
    _id: req._id,
    status: req.status,
    requestedAt: req.requestedAt,
    releasedAt: req.releasedAt,
    assetId:
      req.assetId && typeof req.assetId === "object" && req.assetId._id
        ? { _id: req.assetId._id, title: req.assetId.title }
        : pickId(req.assetId),
    nomineeId:
      req.nomineeId && typeof req.nomineeId === "object" && req.nomineeId._id
        ? { _id: req.nomineeId._id, name: req.nomineeId.name }
        : pickId(req.nomineeId),
  };
};

export const serializeAdminAccessRequest = (req) => {
  if (!req) return null;
  return {
    _id: req._id,
    status: req.status,
    requestedAt: req.requestedAt,
    releasedAt: req.releasedAt,
    ownerId:
      req.ownerId && typeof req.ownerId === "object" && req.ownerId._id
        ? { _id: req.ownerId._id, name: req.ownerId.name, email: req.ownerId.email }
        : pickId(req.ownerId),
    nomineeId:
      req.nomineeId && typeof req.nomineeId === "object" && req.nomineeId._id
        ? {
            _id: req.nomineeId._id,
            name: req.nomineeId.name,
            email: req.nomineeId.email,
            relationship: req.nomineeId.relationship,
          }
        : pickId(req.nomineeId),
    assetId:
      req.assetId && typeof req.assetId === "object" && req.assetId._id
        ? {
            _id: req.assetId._id,
            title: req.assetId.title,
            category: req.assetId.category,
          }
        : pickId(req.assetId),
  };
};

export const serializeAuditLog = (log) => {
  if (!log) return null;
  return {
    _id: log._id,
    action: log.action,
    resourceType: log.resourceType,
    resourceId: log.resourceId,
    ipAddress: log.ipAddress,
    userAgent: log.userAgent,
    timestamp: log.timestamp,
    actorId:
      log.actorId && typeof log.actorId === "object" && log.actorId._id
        ? {
            _id: log.actorId._id,
            name: log.actorId.name,
            email: log.actorId.email,
            role: log.actorId.role,
          }
        : null,
  };
};
