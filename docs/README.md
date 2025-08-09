# Project Handover – Build Progress and Roadmap

This document tracks our goals, current status, and what’s left. It is intended to be the front page for the repo (mirrored in `README.md`).

## Goal

Build a SaaS for freelancers and clients to share projects and files with roles (Client/Freelancer), notes, comments, and secure file transfers.

## Current Status

- Frontend (React + Vite + Tailwind + shadcn/ui)
  - Landing page with CTA
  - Role-based signup page (Client or Freelancer)
  - Dashboard page listing projects; create project; upload files; add comments and handover notes
  - Clean white theme and responsive layout

- Backend (Node.js + Hono + Drizzle + Postgres)
  - Auth middleware verifies Firebase ID tokens (emulator in dev) with optional server JWT fallback
  - CRUD endpoints: Users (signup role), Projects (list/get/create/update/delete), Files (list/upload/delete), Comments (list/create), Handover Notes (list/create)
  - Local file uploads saved to `data/uploads` and served via `/uploads/*` in dev
  - Database schema and migration files added

- Docs
  - `docs/api.md` lists endpoints and usage
  - `dev_plan.md` provides setup, env, emulator, and storage strategy

## Known Issues / Fixes

- Firebase Emulator “backup failed” logs: disabled periodic backup integration in our dev run; the script remains available but does not block execution. Use `firebase emulators:start --import ./data/firebase --export-on-exit` from `dev_plan.md` instead.
- Registration flow: The role is stored post-auth via `POST /api/v1/users/signup`. Frontend calls this after Firebase sign-up/sign-in.
- File uploads: Switched to the web-standard `formData()` parsing on the backend for Cloudflare/Node compatibility; removed `formidable` usage in route.

## What’s Left

- Add project membership management (invite/remove)
- Project detail page with file list, comments, notes, downloads, and delete
- Pagination and loading states for lists
- Robust role storage (separate table vs display_name prefix)
- Production storage: Firebase Storage adapter + signed download links
- E2E tests and CI

## Local Setup (Short)

1. Set env files (see `dev_plan.md` for templates)
2. Start Postgres (Docker Compose)
3. Start Firebase Emulator (Auth)
4. Run backend and frontend

## API Overview

See `docs/api.md` for all routes and payloads.


