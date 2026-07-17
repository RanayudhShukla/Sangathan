const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ organizationId, userId, action, entityType, entityId, metadata = {} }) => {
  try {
    const log = new ActivityLog({
      organizationId,
      userId,
      action,
      entityType,
      entityId,
      metadata,
    });
    await log.save();
  } catch (error) {
    console.error('Failed to save activity log:', error.message);
  }
};

module.exports = logActivity;
