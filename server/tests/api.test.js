const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../src/app');
const Organization = require('../src/models/Organization');
const User = require('../src/models/User');
const Project = require('../src/models/Project');
const Task = require('../src/models/Task');
const RefreshToken = require('../src/models/RefreshToken');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

beforeAll(async () => {
  // Start memory server as a single-node replica set to support transactions
  mongoServer = await MongoMemoryServer.create({
    replSet: { count: 1 }
  });
  const testMongoUri = mongoServer.getUri();

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(testMongoUri);
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  // Clear collections before each test to maintain clean state
  await Organization.deleteMany({});
  await User.deleteMany({});
  await Project.deleteMany({});
  await Task.deleteMany({});
  await RefreshToken.deleteMany({});
});

describe('TeamFlow API End-to-End Suite', () => {
  describe('Authentication & Registration Flow', () => {
    it('should register a new organization and admin user successfully', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Acme Corp Admin',
          email: 'admin@acme.com',
          password: 'securepassword',
          organizationName: 'Acme Corp',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty('accessToken');
      expect(res.body).toHaveProperty('refreshToken');
      expect(res.body.user.name).toBe('Acme Corp Admin');
      expect(res.body.user.role).toBe('ADMIN');

      // Verify organization was created
      const org = await Organization.findOne({ name: 'Acme Corp' });
      expect(org).toBeTruthy();
      expect(org.owner.toString()).toBe(res.body.user.id);
    });

    it('should login an existing user and return access and refresh tokens', async () => {
      // Pre-register user
      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Acme Admin',
          email: 'admin@acme.com',
          password: 'securepassword',
          organizationName: 'Acme Corp',
        });

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@acme.com',
          password: 'securepassword',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.accessToken).toBeDefined();
      expect(res.body.refreshToken).toBeDefined();
      expect(res.body.user.email).toBe('admin@acme.com');
    });

    it('should fail login with invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@acme.com',
          password: 'wrongpassword',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should refresh the access token using a valid refresh token', async () => {
      const regRes = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Acme Admin',
          email: 'admin@acme.com',
          password: 'securepassword',
          organizationName: 'Acme Corp',
        });

      const refreshRes = await request(app)
        .post('/api/auth/refresh')
        .send({
          refreshToken: regRes.body.refreshToken,
        });

      expect(refreshRes.status).toBe(200);
      expect(refreshRes.body.success).toBe(true);
      expect(refreshRes.body.accessToken).toBeDefined();
    });

    it('should fail token refresh with an invalid refresh token', async () => {
      const refreshRes = await request(app)
        .post('/api/auth/refresh')
        .send({
          refreshToken: 'invalid_refresh_token_here',
        });

      expect(refreshRes.status).toBe(401);
      expect(refreshRes.body.success).toBe(false);
    });

    it('should prevent access to protected routes without a token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });
  });

  describe('RBAC & Project / Task CRUD', () => {
    let adminToken;
    let memberToken;
    let projectId;

    beforeEach(async () => {
      // 1. Create Organization & Admin
      const adminReg = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Admin User',
          email: 'admin@test.com',
          password: 'password123',
          organizationName: 'Test Org',
        });
      adminToken = adminReg.body.accessToken;

      // 2. Invite a Member under the same organization using the Admin session
      const memberReg = await request(app)
        .post('/api/members')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Member User',
          email: 'member@test.com',
          password: 'password123',
          role: 'MEMBER',
        });

      // Log in as Member
      const memberLogin = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'member@test.com',
          password: 'password123',
        });
      memberToken = memberLogin.body.accessToken;
    });

    it('should allow ADMIN to create, update, and delete projects', async () => {
      // Create Project
      const createRes = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Project',
          description: 'A test project description',
          priority: 'MEDIUM',
        });

      expect(createRes.status).toBe(201);
      projectId = createRes.body.data._id;

      // Update Project
      const updateRes = await request(app)
        .put(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Project Name',
        });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.name).toBe('Updated Project Name');

      // Delete Project
      const deleteRes = await request(app)
        .delete(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleteRes.status).toBe(200);

      // Verify deletion
      const checkProject = await Project.findById(projectId);
      expect(checkProject).toBeNull();
    });

    it('should prevent MEMBER from creating, updating, or deleting projects', async () => {
      // Create Project
      const createRes = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${memberToken}`)
        .send({
          name: 'Member Project',
        });
      expect(createRes.status).toBe(403);

      // Create project first as admin
      const adminProj = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Admin Project',
        });
      const id = adminProj.body.data._id;

      // Update project as member
      const updateRes = await request(app)
        .put(`/api/projects/${id}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .send({
          name: 'Hacked name',
        });
      expect(updateRes.status).toBe(403);

      // Delete project as member
      const deleteRes = await request(app)
        .delete(`/api/projects/${id}`)
        .set('Authorization', `Bearer ${memberToken}`);
      expect(deleteRes.status).toBe(403);
    });

    it('should allow both Admin and Member to manage Tasks within organization', async () => {
      // 1. Admin creates project
      const adminProj = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Admin Project',
        });
      const pid = adminProj.body.data._id;

      // 2. Member creates task
      const createTaskRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${memberToken}`)
        .send({
          title: 'Member Task',
          projectId: pid,
          priority: 'HIGH',
        });
      expect(createTaskRes.status).toBe(201);
      const taskId = createTaskRes.body.data._id;

      // 3. Member updates task status
      const updateTaskRes = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .send({
          status: 'IN_PROGRESS',
        });
      expect(updateTaskRes.status).toBe(200);
      expect(updateTaskRes.body.data.status).toBe('IN_PROGRESS');

      // 4. Member attempts to delete task -> should fail (Only Admin can delete tasks)
      const deleteFailRes = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${memberToken}`);
      expect(deleteFailRes.status).toBe(403);

      // 5. Admin deletes task -> should succeed
      const deleteSuccessRes = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleteSuccessRes.status).toBe(200);
    });
  });

  describe('Tenant Isolation Verification', () => {
    let tokenA;
    let tokenB;
    let projectAId;

    beforeEach(async () => {
      // Create Organization A & User A
      const regA = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'User Alpha',
          email: 'alpha@company.com',
          password: 'password123',
          organizationName: 'Company Alpha',
        });
      tokenA = regA.body.accessToken;

      // Create Organization B & User B
      const regB = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'User Beta',
          email: 'beta@company.com',
          password: 'password123',
          organizationName: 'Company Beta',
        });
      tokenB = regB.body.accessToken;

      // User A creates a project
      const projA = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          name: 'Alpha Secret Project',
        });
      projectAId = projA.body.data._id;
    });

    it('should isolate project data: User B cannot GET User A\'s project', async () => {
      const res = await request(app)
        .get(`/api/projects/${projectAId}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(res.status).toBe(404); // Returns 404 since it filters by user's organizationId
      expect(res.body.success).toBe(false);
    });

    it('should isolate project data: User B cannot UPDATE User A\'s project', async () => {
      const res = await request(app)
        .put(`/api/projects/${projectAId}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({
          name: 'Hacked Alpha Project',
        });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);

      // Verify name didn't change
      const project = await Project.findById(projectAId);
      expect(project.name).toBe('Alpha Secret Project');
    });

    it('should isolate project data: User B cannot DELETE User A\'s project', async () => {
      const res = await request(app)
        .delete(`/api/projects/${projectAId}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(res.status).toBe(404);

      // Verify project still exists
      const project = await Project.findById(projectAId);
      expect(project).toBeTruthy();
    });

    it('should isolate task data: User B cannot CREATE a task under User A\'s project', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${tokenB}`)
        .send({
          title: 'Intruder Task',
          projectId: projectAId,
        });

      expect(res.status).toBe(404); // Project B doesn't own projectAId
      expect(res.body.success).toBe(false);
    });
  });
});
