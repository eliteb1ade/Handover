## Project Handover – Development Plan

Beginner-friendly but detailed guide for setting up and developing the Project Handover SaaS. This plan assumes a monorepo with `ui/` (React + Vite + Tailwind + shadcn/ui) and `server/` (Node.js + Hono API), PostgreSQL for primary data, and Firebase for Authentication (and optionally Firestore/Storage in dev via emulator; Firebase Storage in production).

The goal: let a full‑stack developer start coding immediately.


## Tech Stack

- Frontend: React (Vite), TailwindCSS, shadcn/ui, React Router, React Query, Firebase Web SDK (Auth; emulator in dev)
- Backend: Node.js, Hono (API), `pg` (PostgreSQL) with optional ORM (Drizzle or Prisma), Zod (validation)
- Auth: Firebase (ID tokens verified on backend)
- Database: PostgreSQL (local via Docker Compose; hosted Postgres/Supabase in prod)
- File storage: Local disk in dev or Firebase Storage Emulator; Firebase Storage in prod
- Tooling: pnpm workspaces, ESLint/Prettier, Firebase Emulator Suite, Docker Compose


## Monorepo Layout (Volo output)

Top-level tree you provided and how each directory should be used:

- `ui/` – Frontend app
  - `src/` – Application code
    - `app/` – Routes and pages (React Router)
    - `components/` – Reusable UI components (shadcn)
    - `features/` – Slices (auth, projects, files, comments, handover)
    - `lib/` – Helpers (api client, firebase, validation)
    - `styles/` – Tailwind and global CSS
  - `public/` – Static assets
  - `.env` – Frontend env vars (Vite: `VITE_*`)

- `server/` – Backend API (Hono)
  - `src/`
    - `index.ts` – App bootstrap
    - `routes/` – Route modules: `users.ts`, `projects.ts`, `files.ts`, `comments.ts`, `handoverNotes.ts`
    - `middleware/` – `auth.ts` (Firebase token verification), `errors.ts` (error handling), `cors.ts`
    - `services/` – Business logic and orchestration
    - `repositories/` – Database queries (SQL or ORM)
    - `storage/` – `LocalDiskStorageAdapter`, `FirebaseStorageAdapter`
    - `schemas/` – Zod schemas for validation
    - `types/` – Shared types
    - `config/` – Environment parsing and constants
  - `.env` – Backend env vars

- `database-server/` – Local Postgres via Docker Compose, migrations, and seed SQL
  - `docker-compose.yml`
  - `init/` (optional) – SQL run on first container start

- `data/` – Local runtime data (e.g., `data/postgres/` volume, `data/uploads/`, `data/firebase/` emulator state)

- `scripts/` – Node/TS scripts for seed, maintenance, and utility tasks

- `docs/` – Design and product docs

- Root files: `README.md`, `dev_plan.md`, `pnpm-workspace.yaml`, `package.json`, `.gitignore`, `LICENSE`


## Prerequisites

- Node.js 20+
- pnpm 9+
- Docker & Docker Compose
- Firebase CLI (`npm i -g firebase-tools`)
- Optional: psql client


## Environment Variables

Create `.env` files. You cannot commit secrets; populate locally.

Frontend: `ui/.env`

```
VITE_API_BASE_URL=http://localhost:8787/api/v1

# Firebase web config (dev project)
VITE_FIREBASE_API_KEY=dev-api-key
VITE_FIREBASE_AUTH_DOMAIN=localhost
VITE_FIREBASE_PROJECT_ID=handover-dev
VITE_FIREBASE_STORAGE_BUCKET=handover-dev.appspot.com
VITE_FIREBASE_APP_ID=1:123:web:abc

# Toggle emulator usage from frontend
VITE_USE_FIREBASE_EMULATOR=true
VITE_EMULATOR_AUTH_HOST=127.0.0.1
VITE_EMULATOR_AUTH_PORT=9099
VITE_EMULATOR_FIRESTORE_PORT=8080
VITE_EMULATOR_STORAGE_PORT=9199
```

Backend: `server/.env`

```
NODE_ENV=development
PORT=8787

# PostgreSQL
DATABASE_URL=postgres://postgres:postgres@localhost:5432/handover

# CORS
CORS_ORIGIN=http://localhost:5173

# Firebase – dev uses the Emulator Suite
FIREBASE_PROJECT_ID=handover-dev
# Point Admin SDK to emulators in dev
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199

# Storage driver: local | firebase | firebase-emulator
STORAGE_DRIVER=local
STORAGE_LOCAL_DIR=/absolute/path/to/handover/data/uploads

# Production-only (do not set in dev)
# GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/service-account.json
```

Production notes

- Frontend: set real Firebase web config and `VITE_USE_FIREBASE_EMULATOR=false`.
- Backend: remove emulator host envs, provide `GOOGLE_APPLICATION_CREDENTIALS` and keep `FIREBASE_PROJECT_ID` to match the prod project. Set `STORAGE_DRIVER=firebase`.
- Database: point `DATABASE_URL` to hosted Postgres/Supabase.


## Local Database with Docker Compose

Create `database-server/docker-compose.yml`:

```yaml
version: "3.9"
services:
  postgres:
    image: postgres:16
    container_name: handover-postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: handover
    ports:
      - "5432:5432"
    volumes:
      - ../data/postgres:/var/lib/postgresql/data
      - ./init:/docker-entrypoint-initdb.d # optional .sql/.sh seed files

  pgadmin:
    image: dpage/pgadmin4
    container_name: handover-pgadmin
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@local
      PGADMIN_DEFAULT_PASSWORD: admin
    ports:
      - "5050:80"
    depends_on:
      - postgres
```

Commands

- Start: `docker compose -f database-server/docker-compose.yml up -d`
- Stop: `docker compose -f database-server/docker-compose.yml down`
- Connect (psql): `psql postgres://postgres:postgres@localhost:5432/handover`

Migrations

- Pick one approach:
  - SQL-first with `scripts/migrate.ts` using `postgres`/`pg`.
  - ORM-managed: Drizzle (`drizzle-orm` + `drizzle-kit`) or Prisma.
- Suggested (simple): Drizzle
  - Install (server): `pnpm add -F server drizzle-orm drizzle-kit pg dotenv zod`
  - Add `server/drizzle.config.ts` and `server/src/db/schema.ts`.
  - Run: `pnpm -F server drizzle-kit generate`; `pnpm -F server drizzle-kit migrate`


## Firebase Emulator Suite (Auth, Firestore, Storage)

Files to add at repo root:

`firebase.json`

```json
{
  "emulators": {
    "auth": { "port": 9099, "host": "127.0.0.1" },
    "firestore": { "port": 8080 },
    "storage": { "port": 9199 },
    "ui": { "enabled": true, "port": 4000 }
  },
  "storage": { "rules": "storage.rules" },
  "firestore": { "rules": "firestore.rules" }
}
```

`firestore.rules`

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null; // tighten per collection as needed
    }
  }
}
```

`storage.rules`

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Run emulator and persist state to `data/firebase/`:

```
firebase emulators:start --import ./data/firebase --export-on-exit
```

Frontend (ui) should connect to emulators when `VITE_USE_FIREBASE_EMULATOR=true` using the Firebase Web SDK APIs: `connectAuthEmulator`, `connectFirestoreEmulator`, `connectStorageEmulator`.

Backend (server) uses Firebase Admin SDK pointing to emulators via env variables already set in `server/.env`.


## Security, Auth, and Validation

- Authentication: Firebase ID token via `Authorization: Bearer <idToken>` on every API call.
- Authorization:
  - Global roles: `admin` (internal), `user` (default)
  - Project roles: `owner`, `collaborator`, `client`
  - Access rules:
    - Only members of a project (owner/collaborator/client) can read project, files, comments, and handover notes.
    - Only owner/collaborator can upload/delete files; client can download/view.
    - Only owner can delete project; collaborators can update.
- Validation: Zod schemas for payloads; reject on parse errors with 400.
- Data constraints: Content-type and size limits on upload; sanitize filenames; no path traversal.
- CORS: Allow `CORS_ORIGIN`; block all others.
- Rate limiting: Consider a simple in-memory limiter for dev; provider-based in prod.
- Logging: Structured logs with request id; omit secrets.


## Database Schema (minimal v1)

- `users` (id, email, display_name, photo_url, created_at)
- `projects` (id, owner_user_id, name, description, status, created_at, updated_at)
- `project_members` (project_id, user_id, role, added_at)
- `files` (id, project_id, uploader_user_id, name, mime_type, size_bytes, storage_key, url, created_at)
- `comments` (id, project_id, author_user_id, body, created_at)
- `handover_notes` (id, project_id, author_user_id, title, body, created_at, updated_at)

Indexes

- `project_members (project_id, user_id)` unique
- `files (project_id)`; `comments (project_id)`


## Backend Development (Hono API)

Install (server):

```
pnpm add -F server hono zod pg dotenv cors @hono/zod-validator
pnpm add -D -F server typescript tsx @types/node eslint prettier
```

Structure: `server/src/`

- `index.ts` – create Hono app, register middleware, routes, start server
- `middleware/auth.ts` – verify Firebase ID token using Admin SDK, attach `ctx.var.user`
- `middleware/errors.ts` – map thrown errors to JSON
- `routes/*` – each entity’s CRUD
- `services/*` – business rules and auth checks
- `repositories/*` – database operations (SQL/ORM)
- `storage/*` – storage adapters and factory by `STORAGE_DRIVER`
- `schemas/*` – zod payloads per route

Auth middleware behavior

- Reads `Authorization` header (Bearer token), verifies via Firebase Admin.
- Loads or creates `users` row on first request (upsert by uid/email).
- For project-scoped routes, checks membership and role.

File uploads

- Use Hono multipart middleware to parse uploads.
- Storage adapters:
  - `LocalDiskStorageAdapter` – writes to `STORAGE_LOCAL_DIR/<projectId>/<uuid>-<safeName>` and returns local URL via static serving (`/uploads/...`).
  - `FirebaseStorageAdapter` – uses Admin SDK bucket; in dev, can point to storage emulator when `STORAGE_DRIVER=firebase-emulator`.

Static files in dev (local storage)

- Serve `data/uploads/` under `/uploads/` for authenticated users; enforce project membership before returning files.

Error model

- 400 for validation; 401 for unauthenticated; 403 for unauthorized; 404 not found; 413 payload too large; 415 unsupported media type; 500 fallback.


## Frontend Development (React + Vite + Tailwind + shadcn/ui)

Install (ui):

```
pnpm add -F ui react-router-dom @tanstack/react-query firebase zod react-hook-form @hookform/resolvers
pnpm add -D -F ui typescript @types/react @types/react-dom tailwindcss postcss autoprefixer eslint prettier
npx shadcn add button input textarea card form dropdown-menu dialog avatar progress alert toast tooltip
```

Firebase setup in `ui/src/lib/firebase.ts`

- Initialize app with `VITE_*` config.
- If `VITE_USE_FIREBASE_EMULATOR=true`, call `connectAuthEmulator`, `connectFirestoreEmulator`, `connectStorageEmulator` with host/ports from env.

API client in `ui/src/lib/api.ts`

- Fetch wrapper that injects Firebase ID token: `Authorization: Bearer <idToken>`.
- Handles JSON and errors; base URL from `VITE_API_BASE_URL`.

State/data

- React Query for caching lists and item detail.
- Route protection components that wait for Firebase auth state.

Pages (MVP)

- Auth: Login/Register (email+password in emulator), Logout
- Dashboard: list projects, create project
- Project Detail: view/update project, members, upload files, list/download/delete files, comments, handover notes
- Profile: user display name and photo

Forms

- Use `react-hook-form` with Zod schema validation per payload.


## API Endpoints (v1)

Base: `/api/v1`

Headers: `Authorization: Bearer <Firebase ID token>` for all non-public routes.

- Users
  - `GET /users/me` → current user profile
  - `PUT /users/me` → update display name/photo
  - `GET /users/:id` (admin or self) → read user

- Projects
  - `GET /projects` → list projects for current user
  - `POST /projects` → create project `{ name, description }`
  - `GET /projects/:projectId` → get project
  - `PATCH /projects/:projectId` → update project
  - `DELETE /projects/:projectId` → delete (owner only)
  - `POST /projects/:projectId/members` → add member `{ userId, role }`
  - `DELETE /projects/:projectId/members/:userId` → remove member

- Files
  - `GET /projects/:projectId/files` → list files
  - `POST /projects/:projectId/files` (multipart) → upload file(s)
    - fields: `file` (one or many), optional `label`
  - `GET /projects/:projectId/files/:fileId` → file metadata
  - `GET /projects/:projectId/files/:fileId/download` → stream/download file (authz enforced)
  - `DELETE /projects/:projectId/files/:fileId` → delete file (owner/collaborator)

- Comments
  - `GET /projects/:projectId/comments` → list
  - `POST /projects/:projectId/comments` → create `{ body }`
  - `DELETE /projects/:projectId/comments/:commentId` → delete (author or owner)

- Handover Notes
  - `GET /projects/:projectId/handover-notes` → list
  - `POST /projects/:projectId/handover-notes` → create `{ title, body }`
  - `GET /projects/:projectId/handover-notes/:noteId` → get
  - `PATCH /projects/:projectId/handover-notes/:noteId` → update
  - `DELETE /projects/:projectId/handover-notes/:noteId` → delete

Response shape (example)

```
{ "data": <payload>, "error": null }
{ "data": null, "error": { "code": "VALIDATION_ERROR", "message": "…" } }
```


## Local File Uploads in Development vs Firebase Storage in Production

Storage strategy abstraction: `StorageService` with two adapters.

- Development default: `STORAGE_DRIVER=local`
  - Files saved to `data/uploads/<projectId>/<uuid>-<safeName>`
  - API serves authenticated downloads from this directory via secure route

- Alternative development mode: `STORAGE_DRIVER=firebase-emulator`
  - Uses Firebase Storage Emulator for end-to-end parity testing

- Production: `STORAGE_DRIVER=firebase`
  - Uses Firebase Storage in your project; signed URLs or token-based read

Switching

- Controlled by `STORAGE_DRIVER` env and Firebase emulator host envs.
- Frontend does not change; it always calls the API. The API decides where files go.


## Setup – Step by Step

1) Install dependencies

```
pnpm install
```

2) Create environment files

- `ui/.env` (use values above)
- `server/.env` (use values above)

3) Start PostgreSQL locally

```
docker compose -f database-server/docker-compose.yml up -d
```

4) Start Firebase Emulator Suite (in another terminal)

```
firebase emulators:start --import ./data/firebase --export-on-exit
```

5) Run database migrations (if using Drizzle)

```
pnpm -F server drizzle-kit generate
pnpm -F server drizzle-kit migrate
```

6) Start backend API

```
pnpm -F server dev
```

7) Start frontend

```
pnpm -F ui dev
```

8) Visit the app

- Frontend: `http://localhost:5173`
- API: `http://localhost:8787/api/v1/health` (add a simple health route)


## Recommended NPM Scripts (root `package.json`)

These are suggestions to add:

```
{
  "scripts": {
    "dev": "pnpm -r --parallel dev",
    "dev:db": "docker compose -f database-server/docker-compose.yml up -d",
    "dev:emulators": "firebase emulators:start --import ./data/firebase --export-on-exit",
    "build": "pnpm -r build",
    "lint": "pnpm -r lint"
  }
}
```


## Frontend ↔ Backend Integration Details

- Authentication flow
  - Frontend signs in via Firebase Auth (emulator in dev; real in prod)
  - On each API request, frontend fetch wrapper attaches ID token
  - Backend verifies token, resolves `userId`, authorizes access

- Data fetching
  - Use React Query keys like `['projects']`, `['project', projectId]`, `['files', projectId]`
  - Handle optimistic updates for comments and notes

- File uploads
  - Frontend posts multipart `FormData` with `file` field to `/projects/:projectId/files`
  - Backend returns file metadata with `url` (signed/proxied download route)


## Validation Schemas (examples)

Projects

```
CreateProject = { name: string (1..120), description?: string (0..2000) }
UpdateProject = { name?: string, description?: string, status?: 'active'|'archived' }
```

Comments

```
CreateComment = { body: string (1..5000) }
```

Handover Notes

```
CreateNote = { title: string (1..200), body: string (1..20000) }
```

Files

```
Constraints: max 200MB per file (configurable), allowed types: images, pdf, zip, text, md, docx, xlsx
```


## Permissions Matrix (summary)

- Project owner: full control
- Collaborator: read/write except delete project
- Client: read project, read/download files, post comments, read notes
- Non-member: no access


## Testing Strategy (optional but recommended)

- Unit: Vitest/Jest for services and repositories
- API: Supertest against Hono with emulator-auth mocks
- E2E: Playwright – login (emulator), create project, upload file, comment, note


## Production Considerations

- Secrets: use environment variables or a secrets manager; never commit keys
- HTTPS and secure cookies (if cookies are used)
- CORS: restrict to your domains
- Database migrations in CI/CD
- Observability: request logs, error reporting (Sentry)
- Backups: Postgres dumps; Storage bucket lifecycle rules


## FAQ

- Can I skip Firestore entirely? Yes. Use Postgres for all app data. Firestore can be used in dev emulator only if desired; not required.
- Do I need Supabase locally? Not required. We use plain Postgres via Docker Compose locally; you can point to Supabase Postgres in prod.
- Can I store large binaries? Prefer Firebase Storage (prod) or local disk/emulator (dev). Store only metadata in Postgres.


## Next Steps Checklist

- [ ] Add `firebase.json`, `firestore.rules`, `storage.rules` to repo root
- [ ] Create `database-server/docker-compose.yml`
- [ ] Define DB schema and migrations (Drizzle or Prisma)
- [ ] Implement `server/src/middleware/auth.ts` (Firebase Admin verify)
- [ ] Implement `server/src/storage/*` adapters and secure download route
- [ ] Implement CRUD routes listed above with Zod validation
- [ ] Bootstrap `ui/` with Firebase init and API client wrapper
- [ ] Build core pages and forms (projects, files, comments, notes)
- [ ] Seed local emulator users and sample data


---

This plan is designed to be followed sequentially. After completing the checklist, you should have a working local environment with end‑to‑end auth, database, and file handling, ready to iterate on product features.


