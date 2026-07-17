const User = require('../models/User');
const logActivity = require('../utils/activityLogger');

// @desc    Get all members of the organization
// @route   GET /api/members
// @access  Private
const getMembers = async (req, res, next) => {
  try {
    const members = await User.find({ organizationId: req.user.organizationId }).select('-passwordHash');
    res.status(200).json({
      success: true,
      data: members,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add / Invite a new member to the organization
// @route   POST /api/members
// @access  Private (Admin only)
const addMember = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password',
      });
    }

    // Check if email already registered globally
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email is already registered',
      });
    }

    const memberRole = role === 'ADMIN' ? 'ADMIN' : 'MEMBER';

    const user = new User({
      name,
      email,
      passwordHash: password, // Pre-save will hash it
      organizationId: req.user.organizationId,
      role: memberRole,
    });

    await user.save();

    // Log Activity
    await logActivity({
      organizationId: req.user.organizationId,
      userId: req.user.id,
      action: 'MEMBER_ADDED',
      entityType: 'User',
      entityId: user._id,
      metadata: { name: user.name, email: user.email, role: user.role },
    });

    res.status(201).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a member's role
// @route   PUT /api/members/:id/role
// @access  Private (Admin only)
const updateMemberRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!role || !['ADMIN', 'MEMBER'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid role (ADMIN or MEMBER)',
      });
    }

    // Check if user exists in the organization
    const member = await User.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found or access denied',
      });
    }

    // Prevent changing own role (otherwise could leave org without admin)
    if (member._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role',
      });
    }

    member.role = role;
    await member.save();

    // Log Activity
    await logActivity({
      organizationId: req.user.organizationId,
      userId: req.user.id,
      action: 'MEMBER_ROLE_UPDATED',
      entityType: 'User',
      entityId: member._id,
      metadata: { name: member.name, email: member.email, role: member.role },
    });

    res.status(200).json({
      success: true,
      data: {
        id: member._id,
        name: member.name,
        email: member.email,
        role: member.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a member from the organization
// @route   DELETE /api/members/:id
// @access  Private (Admin only)
const removeMember = async (req, res, next) => {
  try {
    const member = await User.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found or access denied',
      });
    }

    // Prevent deleting yourself
    if (member._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot remove yourself from the organization',
      });
    }

    await User.deleteOne({ _id: member._id });

    // Log Activity
    await logActivity({
      organizationId: req.user.organizationId,
      userId: req.user.id,
      action: 'MEMBER_REMOVED',
      entityType: 'User',
      entityId: member._id,
      metadata: { name: member.name, email: member.email },
    });

    res.status(200).json({
      success: true,
      message: 'Member removed from organization successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMembers,
  addMember,
  updateMemberRole,
  removeMember,
};
