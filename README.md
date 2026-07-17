# Sangathan – Multi-Tenant Team & Project Management SaaS

Sangathan (meaning *Organization/Association* in Hindi) is a production-grade, highly secure, multi-tenant project and task management SaaS platform. Designed for modern collaborative workspaces, it implements strict logical tenant isolation, JWT-based double-token authentication, role-based access control, real-time WebSocket events, server-side data operations (search/filter/pagination), audit logging, and a responsive dark-mode-enabled dashboard.

---

## 🔗 Live Deployment URLs

- **Live Website (Vercel)**: [https://sangathan-workspace.vercel.app](https://sangathan-workspace.vercel.app)
- **Live Backend API (Render)**: [https://sangathan-backend.onrender.com](https://sangathan-backend.onrender.com)
- **Database Service**: MongoDB Atlas (Cloud Cluster0)

---

## 🚀 Features

- **Double-Token Auth Flow**: JWT access tokens (15m expiry) and database-persisted refresh tokens (7d TTL) with Axios auto-retry interceptor.
- **Tenant Data Isolation**: Database-level query scoping ensures Organization A members can never access, modify, or leak Organization B records.
- **Role-Based Access Control (RBAC)**: Supports roles (`ADMIN` and `MEMBER`). Admins manage organization details, invite roster members, edit/delete projects, and read audit trails. Members manage tasks.
- **Complete CRUD Operations**: Full project and task manipulation with strict authorization checks.
- **Real-Time WebSocket Updates**: Socket.io integration with organization-specific rooms ensures zero cross-tenant leakage.
- **Server-Side Data Operations**: REST endpoints implementing pagination, search, status/priority filtering, and sorting.
- **File Uploads**: Supports avatar profiles and task attachments with Multer and local fallback.
- **Audit Logging**: Logs user registration, logins, member changes, project modifications, and task statuses in a tenant-isolated log database.
- **Dark Mode**: High-fidelity dark mode toggle with preference persistence.

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, React Router v6, Axios, Socket.io-client, Lucide Icons.
- **Backend**: Node.js, Express, Socket.io, Multer, Helmet, Cors, Express-rate-limit.
- **Database**: MongoDB Atlas & Mongoose.

---

## 📁 Folder Structure

```text
Sangathan/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # Badge, Modal, Layout, Toast
│   │   ├── contexts/       # Auth, Sockets, Theme, Toast Contexts
│   │   ├── pages/          # Landing, Login, Register, Dashboard, Projects, Tasks, Members...
│   │   ├── utils/          # Axios API Config
│   │   ├── App.jsx         # Routes Configuration
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                 # Express Backend
│   ├── src/
│   │   ├── config/         # DB connection
│   │   ├── controllers/    # Express controllers (Auth, Project, Task, Org, Members, Audit...)
│   │   ├── middleware/     # Auth, Tenant, RBAC, RateLimit, ErrorHandler
│   │   ├── models/         # Mongoose Schemas (User, Org, Project, Task, AuditLog, Token)
│   │   ├── routes/         # REST API Routing
│   │   ├── sockets/        # Socket.io connection & room broadcasts
│   │   └── utils/          # Activity logger, JWT token tools, Seed script
│   └── tests/              # Jest / Supertest integration test suite
└── package.json            # Root workspace task runner
```

---

## ⚙️ Production Environment Variables

### Backend (`server/.env`)
```env
PORT=5000
MONGODB_URI=mongodb+srv://11gamermin_db_user:U1D2N7ctetPSjeFk@cluster0.hgjgwex.mongodb.net/teamflow?appName=Cluster0
JWT_SECRET=super_secret_access_token_key_12345
JWT_REFRESH_SECRET=super_secret_refresh_token_key_67890
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
CLIENT_URL=https://sangathan-workspace.vercel.app
NODE_ENV=production
```

### Frontend (`client/.env.production`)
```env
VITE_API_URL=https://sangathan-backend.onrender.com/api
VITE_SOCKET_URL=https://sangathan-backend.onrender.com
```

---

## 💻 Local Development Setup

1. **Install Dependencies** (from workspace root):
   ```bash
   npm run install-all
   ```
2. **Seed Demo Workspace Data**:
   ```bash
   npm run seed
   ```
3. **Start Development Servers**:
   ```bash
   npm run dev
   ```
   This will spin up both the Express server (`http://localhost:5000`) and Vite Client (`http://localhost:5173`) concurrently.

---

## 🧪 Testing

We use Jest and Supertest to evaluate API correctness, RBAC restrictions, and tenant boundaries.

Run tests:
```bash
npm run test
```

---

## 👥 Demo Credentials (from Seed)

You can register with any **custom email** to create a fresh organization, or log in with these pre-seeded demo accounts:

### Organization A (Alpha Corp)
- **Admin**: `alpha_admin@teamflow.com` / `password123`
- **Member 1**: `alpha_member1@teamflow.com` / `password123`
- **Member 2**: `alpha_member2@teamflow.com` / `password123`

### Organization B (Beta Corp)
- **Admin**: `beta_admin@teamflow.com` / `password123`
