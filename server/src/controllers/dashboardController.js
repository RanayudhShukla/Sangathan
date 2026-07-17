const Project = require('../models/Project');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get dashboard metrics and trends
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const orgId = req.user.organizationId;

    // Run parallel counts for speed
    const [
      totalProjects,
      totalTasks,
      completedTasks,
      inProgressTasks,
      todoTasks,
      reviewTasks,
      recentProjects,
      recentActivity,
    ] = await Promise.all([
      Project.countDocuments({ organizationId: orgId }),
      Task.countDocuments({ organizationId: orgId }),
      Task.countDocuments({ organizationId: orgId, status: 'DONE' }),
      Task.countDocuments({ organizationId: orgId, status: 'IN_PROGRESS' }),
      Task.countDocuments({ organizationId: orgId, status: 'TODO' }),
      Task.countDocuments({ organizationId: orgId, status: 'REVIEW' }),
      Project.find({ organizationId: orgId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('createdBy', 'name email avatar'),
      ActivityLog.find({ organizationId: orgId })
        .sort({ timestamp: -1 })
        .limit(5)
        .populate('userId', 'name email avatar'),
    ]);

    const pendingTasks = totalTasks - completedTasks;

    res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalProjects,
          totalTasks,
          completedTasks,
          pendingTasks,
          todoTasks,
          inProgressTasks,
          reviewTasks,
        },
        recentProjects,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
};
