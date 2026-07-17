const express = require('express');
const { getActivityLogs } = require('../controllers/logController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { requireTenant } = require('../middleware/tenant');

const router = express.Router();

router.use(protect);
router.use(requireTenant);

router.get('/', authorize('ADMIN'), getActivityLogs);

module.exports = router;
