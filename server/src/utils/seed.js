require('dotenv').config();
const mongoose = require('mongoose');
const Organization = require('../models/Organization');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const RefreshToken = require('../models/RefreshToken');

const seedData = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected. Cleaning database...');

    // Drop all collections
    await Organization.deleteMany({});
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    await ActivityLog.deleteMany({});
    await RefreshToken.deleteMany({});

    console.log('Database cleared. Seeding Organization A...');

    // 1. Create Org A
    const orgA = new Organization({
      name: 'Alpha Corp',
      slug: 'alpha-corp',
    });
    await orgA.save();

    // 2. Create Org A Users
    // Admin
    const alphaAdmin = new User({
      name: 'Alpha Admin',
      email: 'alpha_admin@teamflow.com',
      passwordHash: 'password123', // Will be hashed by pre-save hook
      organizationId: orgA._id,
      role: 'ADMIN',
    });
    await alphaAdmin.save();

    // Update Org A owner
    orgA.owner = alphaAdmin._id;
    await orgA.save();

    // Members
    const alphaMember1 = new User({
      name: 'Alpha Member One',
      email: 'alpha_member1@teamflow.com',
      passwordHash: 'password123',
      organizationId: orgA._id,
      role: 'MEMBER',
    });
    await alphaMember1.save();

    const alphaMember2 = new User({
      name: 'Alpha Member Two',
      email: 'alpha_member2@teamflow.com',
      passwordHash: 'password123',
      organizationId: orgA._id,
      role: 'MEMBER',
    });
    await alphaMember2.save();

    // 3. Create Org A Projects
    const projectA1 = new Project({
      name: 'Website Redesign',
      description: 'Upgrade the marketing website to a modern tech stack.',
      status: 'ACTIVE',
      priority: 'HIGH',
      organizationId: orgA._id,
      createdBy: alphaAdmin._id,
      members: [alphaMember1._id, alphaMember2._id],
    });
    await projectA1.save();

    const projectA2 = new Project({
      name: 'Mobile App',
      description: 'Develop the react native application.',
      status: 'PLANNING',
      priority: 'MEDIUM',
      organizationId: orgA._id,
      createdBy: alphaAdmin._id,
      members: [alphaMember1._id],
    });
    await projectA2.save();

    // 4. Create Org A Tasks
    const taskA1_1 = new Task({
      title: 'Design Mockups',
      description: 'Create Figma designs for the home page.',
      status: 'DONE',
      priority: 'HIGH',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // +2 days
      projectId: projectA1._id,
      assignedTo: alphaMember1._id,
      organizationId: orgA._id,
      createdBy: alphaAdmin._id,
    });
    await taskA1_1.save();

    const taskA1_2 = new Task({
      title: 'Setup Vite & Tailwind',
      description: 'Initialize Vite project and configure Tailwind CSS.',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // +5 days
      projectId: projectA1._id,
      assignedTo: alphaMember2._id,
      organizationId: orgA._id,
      createdBy: alphaAdmin._id,
    });
    await taskA1_2.save();

    const taskA2_1 = new Task({
      title: 'Define API Specs',
      description: 'Draft REST endpoints for mobile authentication.',
      status: 'TODO',
      priority: 'LOW',
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // +10 days
      projectId: projectA2._id,
      assignedTo: alphaMember1._id,
      organizationId: orgA._id,
      createdBy: alphaAdmin._id,
    });
    await taskA2_1.save();

    console.log('Organization A seeded. Seeding Organization B...');

    // 5. Create Org B
    const orgB = new Organization({
      name: 'Beta Corp',
      slug: 'beta-corp',
    });
    await orgB.save();

    // 6. Create Org B Admin
    const betaAdmin = new User({
      name: 'Beta Admin',
      email: 'beta_admin@teamflow.com',
      passwordHash: 'password123',
      organizationId: orgB._id,
      role: 'ADMIN',
    });
    await betaAdmin.save();

    orgB.owner = betaAdmin._id;
    await orgB.save();

    // 7. Create Org B Projects
    const projectB1 = new Project({
      name: 'Marketing Campaign',
      description: 'Plan the product relaunch campaign.',
      status: 'ACTIVE',
      priority: 'MEDIUM',
      organizationId: orgB._id,
      createdBy: betaAdmin._id,
      members: [],
    });
    await projectB1.save();

    // 8. Create Org B Tasks
    const taskB1_1 = new Task({
      title: 'Write Copy',
      description: 'Draft copy for the emails and social posts.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      projectId: projectB1._id,
      assignedTo: betaAdmin._id,
      organizationId: orgB._id,
      createdBy: betaAdmin._id,
    });
    await taskB1_1.save();

    console.log('Organization B seeded.');
    console.log('Seeding Activity Logs...');

    await ActivityLog.create([
      {
        organizationId: orgA._id,
        userId: alphaAdmin._id,
        action: 'PROJECT_CREATED',
        entityType: 'Project',
        entityId: projectA1._id,
        metadata: { name: projectA1.name },
      },
      {
        organizationId: orgA._id,
        userId: alphaAdmin._id,
        action: 'PROJECT_CREATED',
        entityType: 'Project',
        entityId: projectA2._id,
        metadata: { name: projectA2.name },
      },
      {
        organizationId: orgB._id,
        userId: betaAdmin._id,
        action: 'PROJECT_CREATED',
        entityType: 'Project',
        entityId: projectB1._id,
        metadata: { name: projectB1.name },
      },
    ]);

    console.log('Database Seeding Completed Successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedData();
