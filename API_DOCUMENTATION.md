# TeamFlow REST API Documentation

This document describes the REST API endpoints, method types, parameters, role restrictions, and JSON response models for the TeamFlow Multi-Tenant SaaS platform.

All routes are prefixed with `/api`.

---

## 🔒 Authentication Routes

### 1. Register a new Tenant Organization
* **Endpoint**: `/auth/register`
* **Method**: `POST`
* **Authentication**: None
* **Role**: None (registers initial user as `ADMIN`)
* **Request Body**:
  ```json
  {
    "name": "Full Name",
    "email": "user@org.com",
    "password": "strongpassword",
    "organizationName": "Organization Name"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "accessToken": "eyJhb...",
    "refreshToken": "eyJhb...",
    "user": {
      "id": "603d2b...",
      "name": "Full Name",
      "email": "user@org.com",
      "role": "ADMIN",
      "organizationId": "603d2a..."
    }
  }
  ```

### 2. Login User
* **Endpoint**: `/auth/login`
* **Method**: `POST`
* **Authentication**: None
* **Request Body**:
  ```json
  {
    "email": "user@org.com",
    "password": "strongpassword"
  }
  ```
* **Success Response (200 OK)**: Similar to Register response.

### 3. Invalidate/Logout Session
* **Endpoint**: `/auth/logout`
* **Method**: `POST`
* **Request Body**:
  ```json
  {
    "refreshToken": "eyJhb..."
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Logged out successfully"
  }
  ```

### 4. Refresh Access Token
* **Endpoint**: `/auth/refresh`
* **Method**: `POST`
* **Request Body**:
  ```json
  {
    "refreshToken": "eyJhb..."
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "accessToken": "new_eyJhb..."
  }
  ```

### 5. Get Current User Session Info
* **Endpoint**: `/auth/me`
* **Method**: `GET`
* **Authentication**: Bearer Access Token
* **Success Response (200 OK)**: User profile data with organization sub-elements populated.

---

## 📁 Project Routes (Strict Tenant Isolation & Admin Write RBAC)

### 1. Get Projects
* **Endpoint**: `/projects`
* **Method**: `GET`
* **Authentication**: Bearer Access Token
* **Query Parameters**:
  - `page`: default `1`
  - `limit`: default `10`
  - `search`: filters project by name or description
  - `status`: filters by `PLANNING`, `ACTIVE`, `COMPLETED`, `ON_HOLD`
  - `priority`: filters by `LOW`, `MEDIUM`, `HIGH`
  - `sortBy`: default `createdAt`
  - `order`: `asc` or `desc` (default `desc`)
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 12,
      "totalPages": 2
    }
  }
  ```

### 2. Create Project
* **Endpoint**: `/projects`
* **Method**: `POST`
* **Authentication**: Bearer Access Token
* **Role**: `ADMIN` only
* **Request Body**:
  ```json
  {
    "name": "New Project",
    "description": "Project details",
    "status": "PLANNING",
    "priority": "HIGH",
    "members": ["603d2b..."]
  }
  ```

### 3. Update Project
* **Endpoint**: `/projects/:id`
* **Method**: `PUT`
* **Authentication**: Bearer Access Token
* **Role**: `ADMIN` only

### 4. Delete Project
* **Endpoint**: `/projects/:id`
* **Method**: `DELETE`
* **Authentication**: Bearer Access Token
* **Role**: `ADMIN` only

---

## 📋 Task Routes

### 1. Get Tasks
* **Endpoint**: `/tasks`
* **Method**: `GET`
* **Query Parameters**: Similar to Projects, plus `projectId` and `assignedTo`.

### 2. Create Task (Supports multipart/form-data for attachments)
* **Endpoint**: `/tasks`
* **Method**: `POST`
* **Authentication**: Bearer Access Token
* **Request Body**: `title`, `description`, `projectId`, `dueDate`, `assignedTo`, `priority`, `status`, `attachment` (file).

### 3. Update Task
* **Endpoint**: `/tasks/:id`
* **Method**: `PUT`

### 4. Delete Task
* **Endpoint**: `/tasks/:id`
* **Method**: `DELETE`
* **Authentication**: Bearer Access Token
* **Role**: `ADMIN` only

---

## 👥 Member Administration Routes (Admin Only mutation)

### 1. List Members
* **Endpoint**: `/members`
* **Method**: `GET`
* **Authentication**: Bearer Access Token

### 2. Add/Invite Member
* **Endpoint**: `/members`
* **Method**: `POST`
* **Authentication**: Bearer Access Token
* **Role**: `ADMIN` only
* **Request Body**: `name`, `email`, `password`, `role` (`ADMIN` or `MEMBER`).

### 3. Update Member Role
* **Endpoint**: `/members/:id/role`
* **Method**: `PUT`
* **Authentication**: Bearer Access Token
* **Role**: `ADMIN` only
* **Request Body**: `role` (`ADMIN` or `MEMBER`).

### 4. Remove Member
* **Endpoint**: `/members/:id`
* **Method**: `DELETE`
* **Authentication**: Bearer Access Token
* **Role**: `ADMIN` only

---

## 📊 Dashboard Stats

### 1. Fetch Aggregated Statistics
* **Endpoint**: `/dashboard/stats`
* **Method**: `GET`
* **Authentication**: Bearer Access Token
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "metrics": {
        "totalProjects": 3,
        "totalTasks": 8,
        "completedTasks": 2,
        "pendingTasks": 6,
        "todoTasks": 2,
        "inProgressTasks": 3,
        "reviewTasks": 1
      },
      "recentProjects": [...],
      "recentActivity": [...]
    }
  }
  ```

---

## 🔍 Audit Logs

### 1. Fetch Activity logs
* **Endpoint**: `/activity-logs`
* **Method**: `GET`
* **Authentication**: Bearer Access Token
* **Role**: `ADMIN` only
