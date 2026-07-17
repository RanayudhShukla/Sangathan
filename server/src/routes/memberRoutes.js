const express = require('express');
const {
  getMembers,
  addMember,
  updateMemberRole,
  removeMember,
} = require('../controllers/memberController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { requireTenant } = require('../middleware/tenant');

const router = express.Router();

router.use(protect);
router.use(requireTenant);

router.route('/')
  .get(getMembers)
  .post(authorize('ADMIN'), addMember);

router.route('/:id/role')
  .put(authorize('ADMIN'), updateMemberRole);

router.route('/:id')
  .delete(authorize('ADMIN'), removeMember);

module.exports = router;
