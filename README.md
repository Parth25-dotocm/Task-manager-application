# Team Task Manager

A production-ready full-stack SaaS project/task management app with dark futuristic glassmorphism UI, JWT authentication, Admin/Member role-based access, Prisma/PostgreSQL persistence, and Railway-only deployment configuration.

## Features

- Signup, login, JWT session persistence, and `/api/auth/me`
- Admin and Member roles
- Project CRUD for Admins
- Project membership management for Admins
- Task CRUD and assignment for Admins
- Member project/task visibility scoped to assigned projects
- Member status updates for their own assigned tasks
- Dashboard stats, recent tasks, my tasks, and Recharts visualizations
- Responsive React/Vite frontend with Tailwind CSS, Framer Motion, Lucide icons, reusable glass UI components, stat cards, project cards, task cards, modals, sidebar, and navbar

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion, Lucide React, Recharts
- Backend: Node.js, Express.js
- Database: PostgreSQL on Railway
- ORM: Prisma
- Auth: JWT and bcrypt
- Deployment: Railway only

## Local Setup

Node.js 20+ and PostgreSQL are required.

```bash
npm run install:all
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Set `backend/.env`:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
JWT_SECRET="use-a-long-random-secret"
FRONTEND_URL="http://localhost:5173"
PORT=4000
```

Set `frontend/.env`:

```bash
VITE_API_URL="http://localhost:4000"
```

Run database setup and seed:

```bash
npm --prefix backend run build
npm --prefix backend exec prisma migrate dev -- --name init
npm --prefix backend run seed
```

Start both apps:

```bash
npm --prefix backend run dev
npm --prefix frontend run dev
```

Frontend: `http://localhost:5173`  
Backend health check: `http://localhost:4000/health`

## Demo Credentials

Admin:

- Email: `admin@example.com`
- Password: `Admin@123`

Member:

- Email: `member@example.com`
- Password: `Member@123`

## Railway Deployment

Create three Railway services:

1. PostgreSQL database
2. Backend service from `backend/`
3. Frontend service from `frontend/`

Backend Railway variables:

```bash
DATABASE_URL=${{Postgres.DATABASE_URL}}
JWT_SECRET=your-long-random-production-secret
FRONTEND_URL=https://your-frontend.up.railway.app
PORT=${{PORT}}
```

Frontend Railway variables:

```bash
VITE_API_URL=https://your-backend.up.railway.app
PORT=${{PORT}}
```

Backend deployment uses `backend/railway.json` and runs:

```bash
npm run railway:release && npm start
```

That command runs `prisma migrate deploy`, runs the seed script, and starts Express.

Frontend deployment uses `frontend/railway.json` and runs:

```bash
npm run build
npm run preview -- --port ${PORT:-4173}
```

After deployment:

- Confirm `https://your-backend.up.railway.app/health` returns `{ "status": "ok" }`
- Set `FRONTEND_URL` on the backend to the deployed frontend URL
- Set `VITE_API_URL` on the frontend to the deployed backend URL
- Redeploy both services if URLs changed

## API Docs

All protected routes require:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

### Auth

`POST /api/auth/signup`

```json
{ "name": "New User", "email": "user@example.com", "password": "Password123" }
```

`POST /api/auth/login`

```json
{ "email": "admin@example.com", "password": "Admin@123" }
```

`GET /api/auth/me`

### Projects

`GET /api/projects`  
`POST /api/projects` Admin only

```json
{ "name": "Project Name", "description": "Project description" }
```

`GET /api/projects/:id`  
`PUT /api/projects/:id` Admin only  
`DELETE /api/projects/:id` Admin only  
`POST /api/projects/:id/members` Admin only

```json
{ "email": "member@example.com" }
```

`DELETE /api/projects/:id/members/:userId` Admin only

### Tasks

`GET /api/tasks`  
`POST /api/tasks` Admin only

```json
{
  "title": "Design review",
  "description": "Review dashboard cards",
  "priority": "HIGH",
  "status": "TODO",
  "dueDate": "2026-06-01",
  "projectId": "project-id",
  "assignedToId": "user-id"
}
```

`GET /api/tasks/:id`  
`PUT /api/tasks/:id` Admin only  
`DELETE /api/tasks/:id` Admin only  
`PATCH /api/tasks/:id/status` Admins or assigned member

```json
{ "status": "DONE" }
```

### Dashboard

`GET /api/dashboard`

Returns stat totals, chart data, recent tasks, and my tasks.

## Production Links

- Railway Live URL: `https://team-task-manager-web-production.up.railway.app`
- Railway API URL: `https://team-task-manager-api-production-41f1.up.railway.app`
- GitHub Repo URL: `https://github.com/your-org/team-task-manager`
- Demo Video: `https://your-demo-video-link`
