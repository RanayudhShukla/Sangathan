const requireTenant = (req, res, next) => {
  if (!req.user || !req.user.organizationId) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: No organization context found for user',
    });
  }
  next();
};

module.exports = { requireTenant };
