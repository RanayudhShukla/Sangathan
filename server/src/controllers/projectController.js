const Project = require('../models/Project');
const Task = require('../models/Task');
const logActivity = require('../utils/activityLogger');
const { emitToOrganization } = require('../sockets/socketManager');

// @desc    Get all projects (paginated, sorted, filtered, searched)
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const status = req.query.status;
    const priority = req.query.priority;
    const sortBy = req.query.sortBy || 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;

    const query = {
      organizationId: req.user.organizationId,
    };

    // Apply search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Apply status filter
    if (status) {
      query.status = status;
    }

    // Apply priority filter
    if (priority) {
      query.priority = priority;
    }

    const total = await Project.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const projects = await Project.find(query)
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar')
      .sort({ [sortBy]: order })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: projects,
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

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    })
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or access denied',
      });
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create project
// @route   POST /api/projects
// @access  Private (Admin only enforced by routes)
const createProject = async (req, res, next) => {
  try {
    const { name, description, status, priority, members } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Project name is required',
      });
    }

    const project = new Project({
      name,
      description,
      status,
      priority,
      members: members || [],
      organizationId: req.user.organizationId,
      createdBy: req.user.id,
    });

    await project.save();

    // Log Activity
    await logActivity({
      organizationId: req.user.organizationId,
      userId: req.user.id,
      action: 'PROJECT_CREATED',
      entityType: 'Project',
      entityId: project._id,
      metadata: { name: project.name },
    });

    // Broadcast update
    emitToOrganization(req.user.organizationId, 'projectUpdated', {
      action: 'created',
      project,
    });

    res.status(201).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin only)
const updateProject = async (req, res, next) => {
  try {
    const { name, description, status, priority, members } = req.body;

    // Check project exists in organization
    const project = await Project.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or access denied',
      });
    }

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (status) project.status = status;
    if (priority) project.priority = priority;
    if (members) project.members = members;

    await project.save();

    // Log Activity
    await logActivity({
      organizationId: req.user.organizationId,
      userId: req.user.id,
      action: 'PROJECT_UPDATED',
      entityType: 'Project',
      entityId: project._id,
      metadata: { name: project.name },
    });

    // Broadcast update
    emitToOrganization(req.user.organizationId, 'projectUpdated', {
      action: 'updated',
      project,
    });

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Admin only)
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or access denied',
      });
    }

    // Delete tasks under this project
    await Task.deleteMany({ projectId: project._id });

    // Delete the project
    await Project.deleteOne({ _id: project._id });

    // Log Activity
    await logActivity({
      organizationId: req.user.organizationId,
      userId: req.user.id,
      action: 'PROJECT_DELETED',
      entityType: 'Project',
      entityId: project._id,
      metadata: { name: project.name },
    });

    // Broadcast update
    emitToOrganization(req.user.organizationId, 'projectUpdated', {
      action: 'deleted',
      projectId: project._id,
    });

    res.status(200).json({
      success: true,
      message: 'Project and associated tasks deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
