# TaskBoard — Internal Task & Management Dashboard

A full-stack internal tool for creating, assigning, and tracking team tasks from a
central dashboard.

## Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18, Vite, Tailwind CSS, React Router, React Query, React Hook Form + Zod, Axios |
| Backend  | NestJS (TypeScript), Sequelize (`@nestjs/sequelize`), Passport + JWT |
| Database | MySQL 8 |

## Features

- **Auth & RBAC** — JWT login/registration, `admin` and `member` roles. Admins manage
  users and any task; members manage tasks they created or are assigned to.
- **Dashboard** — total / pending / in-progress / completed / overdue / assigned-to-me
  counts, plus a recent-tasks feed.
- **Task management** — create, edit, delete, assign, prioritize, due dates, status,
  description, comments.
- **Task list** — server-side search, status/priority/assignee filters, sortable
  columns, pagination.
- **Task detail** — inline-editable status/priority/assignee/due date, a merged
  activity + comments timeline.
- **Activity log** — status/priority/assignee/due-date changes are recorded with who
  changed what and when.
- **External API integration** — `/api/external/users` proxies JSONPlaceholder with a
  request timeout, error handling, and a short in-memory cache; shown on the
  "External Directory" page.
- **UI/UX** — loading skeletons, empty states, error states with retry, confirmation
  dialogs before deletes, responsive layout.

## Project structure

```
newassigment/
├── backend/                 NestJS API
│   └── src/
│       ├── auth/            JWT auth, login/register, guards, strategy
│       ├── users/           user CRUD, roles
│       ├── tasks/           task CRUD, filtering/search/pagination, RBAC
│       ├── comments/        per-task comments
│       ├── activities/      per-task activity/audit log
│       ├── dashboard/       aggregated dashboard stats
│       ├── external/        JSONPlaceholder integration
│       ├── common/          guards, decorators, filters, shared DTOs, enums
│       ├── config/          database config
│       └── database/        seed script
│
├── frontend/                Vite + React app
│   └── src/
│       ├── components/      Button, Modal, Input, Select, Table, Pagination,
│       │                    StatusBadge, PriorityBadge, TaskCard, ConfirmDialog, ...
│       ├── pages/            Login, Register, Dashboard, TasksList, TaskDetail,
│       │                    Users, ExternalDirectory
│       ├── services/         axios instance + one file per API resource
│       ├── hooks/             useTasks, useUsers, useDashboard, useDebounce
│       ├── context/           AuthContext
│       └── routes/            ProtectedRoute, AdminRoute
│
└── README.md
```

## Getting started

### 1. Database

A MySQL 8 server needs to be reachable with the credentials below (defaults match
`backend/.env`):

```
host: 127.0.0.1
port: 3306
user: root
password: admin123
database: task_dashboard
```

If you don't have MySQL running locally, the quickest way is Docker:

```bash
docker run -d --name task-dashboard-mysql \
  -e MYSQL_ROOT_PASSWORD=admin123 \
  -e MYSQL_DATABASE=task_dashboard \
  -p 3306:3306 \
  -v task-dashboard-mysql-data:/var/lib/mysql \
  mysql:8.0
```

### 2. Backend

```bash
cd backend
npm install
npm run start:dev       # tables are auto-created on boot (Sequelize sync)
npm run seed             # optional: creates demo users + sample tasks
```

The API listens on `http://localhost:4000/api`.

Demo accounts created by the seed script:

| Role   | Email               | Password      |
|--------|---------------------|---------------|
| Admin  | admin@example.com   | Password123!  |
| Member | alice@example.com   | Password123!  |
| Member | bob@example.com     | Password123!  |

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The dev server proxies `/api` to `http://localhost:4000`,
so no CORS configuration is needed in development.

## API overview

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/users
POST   /api/users                       (admin)
PATCH  /api/users/:id/role              (admin)

GET    /api/tasks?status=&priority=&assignee=&search=&page=&limit=&sortBy=&sortOrder=
GET    /api/tasks/:id
POST   /api/tasks
PUT    /api/tasks/:id
DELETE /api/tasks/:id

GET    /api/tasks/:id/comments
POST   /api/tasks/:id/comments
GET    /api/tasks/:id/activities

GET    /api/dashboard
GET    /api/external/users
```

All routes except `/auth/register` and `/auth/login` require a `Bearer` JWT. Errors
are returned as `{ statusCode, message, error, path, timestamp }`; validation errors
return `400` with a list of field messages.

## Notable design decisions

- **RBAC**: admins have full access; members can create tasks and edit/delete only
  tasks they created or are assigned to.
- **Sequelize `synchronize`** is used instead of hand-written migrations to keep the
  schema in sync with the models — acceptable for this scope, but the first thing to
  swap for real migrations in a production system.
- **Activity log** only records the four fields called out in the spec (status,
  priority, assignee, due date), not free-text edits to title/description.
