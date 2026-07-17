const ActivityLog = require('../models/ActivityLog');

// @desc    Get organization activity / audit logs
// @route   GET /api/activity-logs
// @access  Private (Admin only recommended, but we can verify in routes)
const getActivityLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const query = {
      organizationId: req.user.organizationId,
    };

    const total = await ActivityLog.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const logs = await ActivityLog.find(query)
      .populate('userId', 'name email avatar')
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActivityLogs,
};
