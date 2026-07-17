const Organization = require('../models/Organization');
const logActivity = require('../utils/activityLogger');

// @desc    Get organization settings
// @route   GET /api/organizations
// @access  Private
const getOrganization = async (req, res, next) => {
  try {
    const organization = await Organization.findById(req.user.organizationId).populate('owner', 'name email avatar');
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }
    res.status(200).json({
      success: true,
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update organization settings
// @route   PUT /api/organizations
// @access  Private (Admin only)
const updateOrganization = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Organization name is required',
      });
    }

    const organization = await Organization.findById(req.user.organizationId);
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    organization.name = name;
    await organization.save();

    // Log Activity
    await logActivity({
      organizationId: req.user.organizationId,
      userId: req.user.id,
      action: 'ORGANIZATION_UPDATED',
      entityType: 'Organization',
      entityId: organization._id,
      metadata: { name: organization.name },
    });

    res.status(200).json({
      success: true,
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrganization,
  updateOrganization,
};
