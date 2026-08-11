# Internal Task & Management Dashboard — Design Spec

Date: 2026-08-11
Status: Approved

## 1. Purpose

Build a full-stack internal task/management dashboard demonstrating frontend + backend
development, API design, project structure, and reusable components/services, per the
assignment brief from Webvory (task: "Internal Task & Management Dashboard").

## 2. Architecture & Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS, React Router (routing), React Query
  (server-state/caching), Axios (HTTP), React Hook Form + Zod (forms/validation).
- **Backend**: NestJS (TypeScript) + `@nestjs/sequelize` (Sequelize ORM) + MySQL.
  Nest's module/controller/provider structure maps directly onto the assignment's
  requested layering:
  - Controllers = routes
  - Providers (services) = services
  - Sequelize models = database models
  - Hand-written Repository classes wrapping Sequelize models = repositories
  - DTOs + `class-validator` = validation schemas
  - Guards = auth / RBAC
- **Auth**: JWT via `@nestjs/jwt` + Passport (`passport-jwt`), bcrypt password hashing,
  `RolesGuard` + `@Roles()` decorator for admin/member RBAC.
- **Database**: MySQL, connecting to `localhost` with user `root` / password `admin123`,
  database name `task_dashboard`.
- **Dev/run**: two independent apps, `frontend/` and `backend/`, each with its own
  `package.json` and `.env`.

## 3. Database Schema

**users**
- id, name, email (unique), password_hash, role (enum: `admin` | `member`), created_at

**tasks**
- id, title, description, status (enum: `pending` | `in_progress` | `completed` | `blocked`),
  priority (enum: `low` | `medium` | `high` | `urgent`), assigned_to (FK → users.id,
  nullable), created_by (FK → users.id), due_date, created_at, updated_at

**comments**
- id, task_id (FK → tasks.id), user_id (FK → users.id), comment, created_at

**task_activities** (activity/audit log)
- id, task_id (FK → tasks.id), user_id (FK → users.id, who made the change),
  field_changed (`status` | `priority` | `assigned_to` | `due_date`), old_value,
  new_value, created_at

**Relationships**: a User can be `assigned_to` many Tasks and `created_by` many Tasks
(two separate associations to the same table); a Task has many Comments and many
Activities. Indexes on `status`, `priority`, `assigned_to`, `due_date` support required
filtering/sorting and the "overdue" dashboard calculation
(`due_date < now AND status != completed`).

## 4. Backend Structure & API

**Module layout** (`backend/src/`):
```
auth/         # AuthController, AuthService, JwtStrategy, RolesGuard, @Roles() decorator,
              # login/register DTOs
users/        # UsersController, UsersService, UsersRepository, User model, DTOs
tasks/        # TasksController, TasksService, TasksRepository, Task model,
              # create/update/query DTOs
comments/     # CommentsController, CommentsService, CommentsRepository, Comment model
activities/   # ActivitiesService, ActivitiesRepository, TaskActivity model
              # (logged via TasksService on field changes)
dashboard/    # DashboardController, DashboardService (aggregation queries)
external/     # ExternalController, ExternalService (JSONPlaceholder integration)
common/       # RolesGuard, exception filter, response interceptor, pagination util, pipes
database/     # Sequelize config, migrations, seeders
```

**Endpoints**
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/users                 (list, for assignee dropdowns — any authed user)
POST   /api/users                 (admin only — create user)
PATCH  /api/users/:id/role        (admin only)

GET    /api/tasks?status=&priority=&assignee=&search=&page=&limit=&sortBy=&sortOrder=
GET    /api/tasks/:id
POST   /api/tasks
PUT    /api/tasks/:id
DELETE /api/tasks/:id

GET    /api/tasks/:id/comments
POST   /api/tasks/:id/comments

GET    /api/tasks/:id/activities

GET    /api/dashboard             (totals, by-status counts, overdue, assigned-to-me)

GET    /api/external/users        (JSONPlaceholder integration)
```

**Cross-cutting concerns**:
- Global `ValidationPipe` (DTOs + `class-validator`) → automatic 400s on invalid input.
- Global exception filter → consistent `{statusCode, message, error}` JSON error shape.
- `JwtAuthGuard` applied to all routes except `/auth/register` and `/auth/login`.
- `RolesGuard` + `@Roles('admin')` on user-management endpoints and task deletion.
- RBAC business rule (enforced in `TasksService`, not just the guard): **admin** has full
  access (create/edit/delete any task, manage users, view all dashboard data); **member**
  can create tasks and edit/comment on tasks they created or are assigned to, but cannot
  delete other users' tasks or manage users.
- Offset pagination (`page`/`limit` query params) returning `{data, total, page, limit}`.

## 5. External API Integration

- Source: **JSONPlaceholder** (`https://jsonplaceholder.typicode.com`), no API key required.
- `ExternalService.getUsers()` fetches `/users`, applies a request timeout, catches/wraps
  network and non-2xx errors into a clean error response, and caches the result in-memory
  for a short TTL (e.g. 60s) to demonstrate rate-limit-conscious usage.
- Exposed via `GET /api/external/users`, displayed on a frontend "External Directory" page.

## 6. Frontend Structure

```
frontend/src/
  components/     # Button, Modal, Input, Select, Table, Pagination, StatusBadge,
                  # PriorityBadge, TaskCard, ConfirmDialog, Spinner, EmptyState, ErrorState
  pages/          # LoginPage, RegisterPage, DashboardPage, TasksListPage,
                  # TaskDetailPage, UsersPage (admin-only), ExternalDirectoryPage
  services/       # api.js (axios instance + interceptors), authService, taskService,
                  # userService, commentService, dashboardService, externalService
  hooks/          # useAuth, useTasks, useDashboard, useDebounce
  context/        # AuthContext (current user, token, role, login/logout)
  routes/         # ProtectedRoute, AdminRoute wrappers
  utils/          # formatDate, statusColors, priorityColors
  App.jsx, main.jsx
```

**Pages**:
- **Login / Register** — JWT auth forms.
- **Dashboard** — stat cards (Total / Pending / In Progress / Completed / Overdue /
  Assigned to Me) from `GET /api/dashboard`, plus a short "recent tasks" list.
- **Tasks List** — table with debounced search, status/priority/assignee filters,
  sortable columns, backend-driven pagination (no client-side filtering of a full
  dataset). Row click → task detail. "New Task" opens a Modal form.
- **Task Detail** — full task info, inline-editable status/priority/assignee/due date,
  description, comments thread, and an activity timeline merged with comments by
  timestamp. Delete button behind a confirmation dialog, enabled per RBAC.
- **Users** (admin-only) — list users, create user, change role.
- **External Directory** — lists data from `GET /api/external/users`.

Data fetching goes through React Query hooks wrapping the `services/` layer; forms use
React Hook Form + Zod validation matching backend DTOs.

## 7. UI/UX

Tailwind-based clean business-tool look: sidebar nav + topbar with user menu, consistent
spacing/typography scale, color-coded `StatusBadge`/`PriorityBadge`, skeleton loaders
while fetching, empty-state messaging when no tasks match filters, toast notifications
for success/error, confirmation dialogs before destructive actions, responsive down to
tablet width (sidebar collapses to a hamburger on mobile).

## 8. Top-Level Project Structure

```
newassigment/
├── backend/    (NestJS app, own package.json, .env for DB/JWT secrets)
├── frontend/   (Vite React app, own package.json, .env for API base URL)
└── README.md   (setup, architecture, API docs, how to run both apps + seed data)
```

## 9. Database Setup

Connect to MySQL at `localhost` with `root`/`admin123`, create database `task_dashboard`.
Sequelize migrations create the tables in section 3. A seed script creates one admin user
and a few sample members/tasks so the app isn't empty on first run.

## 10. Verification Plan

1. **Backend**: Jest unit tests for services (RBAC rules, dashboard aggregation, activity
   logging), plus manual checks of every endpoint including validation-error and
   404/403 cases.
2. **Frontend**: manually drive the app end-to-end in a browser — register/login,
   create/edit/delete a task, filter/search/paginate, add a comment, watch the activity
   log update, view the external directory page, verify RBAC (member vs admin) and all
   loading/empty/error states.
3. Confirm MySQL connects with the given credentials and migrations/seed run cleanly
   from a fresh database.

## 11. Out of Scope

- Kanban board / drag-and-drop, dark mode, file attachments, notifications — not
  selected as bonus features for this build.
- Multi-tenant/team concepts beyond a single shared workspace with admin/member roles.
