const User = require('../models/User');
const Organization = require('../models/Organization');
const RefreshToken = require('../models/RefreshToken');
const { generateAccessToken, generateRefreshToken } = require('../utils/token');
const logActivity = require('../utils/activityLogger');
const mongoose = require('mongoose');

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w-]+/g, '') // Remove all non-word chars
    .replace(/--+/g, '-'); // Replace multiple - with single -
};

// @desc    Register a new user and organization
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, organizationName } = req.body;

    if (!name || !email || !password || !organizationName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, password, and organization name',
      });
    }

    // Check if email already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists',
      });
    }

    // Generate unique slug for organization
    let baseSlug = slugify(organizationName);
    let slug = baseSlug;
    let counter = 1;
    while (await Organization.findOne({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Create Organization
    const organization = new Organization({
      name: organizationName,
      slug,
    });
    const savedOrg = await organization.save();

    // Create User (first user of organization is ADMIN)
    const user = new User({
      name,
      email,
      passwordHash: password, // Pre-save middleware will hash it
      organizationId: savedOrg._id,
      role: 'ADMIN',
    });
    const savedUser = await user.save();

    // Set Organization owner
    savedOrg.owner = savedUser._id;
    await savedOrg.save();

    // Generate JWT Tokens
    const accessToken = generateAccessToken(savedUser);
    const refreshTokenString = generateRefreshToken(savedUser);

    // Save Refresh Token in DB
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 7); // 7 days matching JWT_REFRESH_EXPIRY

    await RefreshToken.create({
      token: refreshTokenString,
      userId: savedUser._id,
      expiresAt: expiry,
    });

    // Log Activity
    await logActivity({
      organizationId: savedOrg._id,
      userId: savedUser._id,
      action: 'USER_REGISTER',
      entityType: 'User',
      entityId: savedUser._id,
      metadata: { name: savedUser.name, email: savedUser.email, organizationName },
    });

    res.status(201).json({
      success: true,
      accessToken,
      refreshToken: refreshTokenString,
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        role: savedUser.role,
        organizationId: savedUser.organizationId,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user and get tokens
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    // Find User
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshTokenString = generateRefreshToken(user);

    // Save refresh token
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 7);

    await RefreshToken.create({
      token: refreshTokenString,
      userId: user._id,
      expiresAt: expiry,
    });

    // Log Activity
    await logActivity({
      organizationId: user.organizationId,
      userId: user._id,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id,
    });

    res.status(200).json({
      success: true,
      accessToken,
      refreshToken: refreshTokenString,
      user: {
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

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
    }

    // Find in DB
    const savedToken = await RefreshToken.findOne({ token: refreshToken });
    if (!savedToken) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
      });
    }

    if (savedToken.expiresAt < new Date()) {
      await RefreshToken.deleteOne({ _id: savedToken._id });
      return res.status(401).json({
        success: false,
        message: 'Refresh token has expired',
      });
    }

    // Find User
    const user = await User.findById(savedToken.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User associated with refresh token not found',
      });
    }

    // Sign new access token
    const accessToken = generateAccessToken(user);

    res.status(200).json({
      success: true,
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user and invalidate token
// @route   POST /api/auth/logout
// @access  Public
const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await RefreshToken.deleteOne({ token: refreshToken });
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash').populate('organizationId', 'name slug');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile / upload avatar
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (name) user.name = name;
    if (req.file) {
      user.avatar = `/uploads/${req.file.filename}`;
    }

    await user.save();

    await logActivity({
      organizationId: user.organizationId,
      userId: user._id,
      action: 'USER_PROFILE_UPDATED',
      entityType: 'User',
      entityId: user._id,
    });

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  updateProfile,
};
