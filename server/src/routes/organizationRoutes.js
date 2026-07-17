const express = require('express');
const { getOrganization, updateOrganization } = require('../controllers/organizationController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { requireTenant } = require('../middleware/tenant');

const router = express.Router();

router.use(protect);
router.use(requireTenant);

router.route('/')
  .get(getOrganization)
  .put(authorize('ADMIN'), updateOrganization);

module.exports = router;
