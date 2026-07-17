const jwt = require('jsonwebtoken');

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      organizationId: user.organizationId,
      role: user.role,
      name: user.name,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
    }
  );
};

const generateRefreshToken = (user) => {
  // Add a random nonce and timestamp to guarantee uniqueness during rapid successive creations (e.g. tests)
  return jwt.sign(
    {
      id: user._id,
      nonce: Math.random().toString(36).substring(2, 15) + Date.now(),
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
    }
  );
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
};
