## Project Handover API (v1)

Base URL: `http://localhost:8787/api/v1`

Auth: Send `Authorization: Bearer <token>` header. Use Firebase ID token in development (Auth Emulator), or server-issued JWT if configured.

### Health
- GET `/` → `{ status: 'ok' }`

### Auth/Users
- GET `/protected/me` → current authenticated user
- POST `/users/signup` → `{ role: 'client'|'freelancer' }` → sets role for the user
// Optional: exchange Firebase ID token for server JWT (if required)
- POST `/auth/session` → `{ firebaseIdToken }` → `{ token }`

### Projects
- GET `/projects` → list projects for current user
- POST `/projects` → `{ name, description? }` → create project
- GET `/projects/:projectId` → get a project (must be a member)

### Files
- GET `/projects/:projectId/files` → list files in project
- POST `/projects/:projectId/files` (multipart) → upload a file (`file` field)
- DELETE `/projects/:projectId/files/:fileId` → delete a file

### Comments
- GET `/projects/:projectId/comments` → list comments
- POST `/projects/:projectId/comments` → `{ body }` create comment

### Handover Notes
- GET `/projects/:projectId/handover-notes` → list notes
- POST `/projects/:projectId/handover-notes` → `{ title, body }` create note

Notes

- All endpoints require auth unless otherwise specified.
- Authorization is project membership-based; owner/collaborator/client roles are respected in business logic.
- In dev, file uploads are stored under `data/uploads/<projectId>/` and exposed via `/uploads/...` when served by the app.


