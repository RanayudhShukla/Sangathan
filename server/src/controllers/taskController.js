const Task = require('../models/Task');
const Project = require('../models/Project');
const logActivity = require('../utils/activityLogger');
const { emitToOrganization } = require('../sockets/socketManager');

// @desc    Get all tasks (paginated, sorted, filtered, searched)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const status = req.query.status;
    const priority = req.query.priority;
    const projectId = req.query.projectId;
    const assignedTo = req.query.assignedTo;
    const sortBy = req.query.sortBy || 'dueDate';
    const order = req.query.order === 'desc' ? -1 : 1;

    const query = {
      organizationId: req.user.organizationId,
    };

    // Apply search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Apply filters
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (projectId) query.projectId = projectId;
    if (assignedTo) query.assignedTo = assignedTo;

    const total = await Task.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const tasks = await Task.find(query)
      .populate('projectId', 'name status')
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ [sortBy]: order })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    })
      .populate('projectId', 'name status')
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or access denied',
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, projectId, assignedTo } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide task title and project ID',
      });
    }

    // Tenant Isolation Check: Verify the associated project belongs to the user's organization
    const project = await Project.findOne({
      _id: projectId,
      organizationId: req.user.organizationId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Associated project not found or access denied',
      });
    }

    const task = new Task({
      title,
      description,
      status,
      priority,
      dueDate,
      projectId,
      assignedTo: assignedTo || undefined,
      organizationId: req.user.organizationId,
      createdBy: req.user.id,
    });

    // Check if attachment file was uploaded
    if (req.file) {
      task.attachment = `/uploads/${req.file.filename}`;
    }

    await task.save();

    // Log Activity
    await logActivity({
      organizationId: req.user.organizationId,
      userId: req.user.id,
      action: 'TASK_CREATED',
      entityType: 'Task',
      entityId: task._id,
      metadata: { title: task.title, project: project.name },
    });

    // Broadcast update
    emitToOrganization(req.user.organizationId, 'taskCreated', task);

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, assignedTo } = req.body;

    // Check task exists in organization
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or access denied',
      });
    }

    // Role Permission logic: If user is a MEMBER, they can update tasks, but they must be assigned to it or belong to the organization
    // Since our query already isolates by organizationId, any member of the org can view/update tasks.
    // Let's add additional check: if MEMBER, can they update any task in the org? Yes, in TeamFlow, members can manage tasks.
    // Let's allow members to update.

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (assignedTo !== undefined) task.assignedTo = assignedTo || undefined;

    if (req.file) {
      task.attachment = `/uploads/${req.file.filename}`;
    }

    await task.save();

    // Fetch updated task fully populated for response/broadcast
    const updatedTask = await Task.findById(task._id)
      .populate('projectId', 'name status')
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar');

    // Log Activity
    await logActivity({
      organizationId: req.user.organizationId,
      userId: req.user.id,
      action: 'TASK_UPDATED',
      entityType: 'Task',
      entityId: task._id,
      metadata: { title: task.title, status: task.status },
    });

    // Broadcast update
    emitToOrganization(req.user.organizationId, 'taskUpdated', updatedTask);

    res.status(200).json({
      success: true,
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or access denied',
      });
    }

    // Member check: Only allow ADMIN to delete tasks, or maybe allow member if they created it?
    // Let's enforce that only ADMIN can delete tasks, or the creator. Let's make it simple: ADMIN only can delete.
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only administrators can delete tasks',
      });
    }

    await Task.deleteOne({ _id: task._id });

    // Log Activity
    await logActivity({
      organizationId: req.user.organizationId,
      userId: req.user.id,
      action: 'TASK_DELETED',
      entityType: 'Task',
      entityId: task._id,
      metadata: { title: task.title },
    });

    // Broadcast update
    emitToOrganization(req.user.organizationId, 'taskDeleted', { taskId: task._id });

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
