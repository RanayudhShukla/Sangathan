const express = require('express');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { requireTenant } = require('../middleware/tenant');
const upload = require('../utils/upload');

const router = express.Router();

router.use(protect);
router.use(requireTenant);

router.route('/')
  .get(getTasks)
  .post(upload.single('attachment'), createTask);

router.route('/:id')
  .get(getTaskById)
  .put(upload.single('attachment'), updateTask)
  .delete(authorize('ADMIN'), deleteTask);

module.exports = router;
