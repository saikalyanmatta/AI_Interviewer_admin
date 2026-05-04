# AI Interview Evaluation System — Nexus AI

A full-stack AI-powered mock interview platform rebuilt from Flask/Python to React + Vite + Express + PostgreSQL.

## Architecture

### Monorepo Structure (pnpm workspaces)
```
artifacts/
  ai-interview/     React + Vite frontend (port 23688, previewPath: /)
  api-server/       Express 5 backend (port 8080, path: /api)
  mockup-sandbox/   Canvas preview server

lib/
  api-spec/         OpenAPI spec (openapi.yaml)
  api-client-react/ React Query hooks (Orval-generated)
  api-zod/          Zod schemas (Orval-generated)
  db/               Drizzle ORM + PostgreSQL schema
```

### Tech Stack
- **Frontend**: React 19, Vite 7, Tailwind CSS v4, shadcn/ui components, wouter routing, TanStack Query
- **Backend**: Express 5, express-session, multer (file uploads), bcryptjs (auth), pdf-parse + mammoth (resume parsing)
- **Database**: PostgreSQL via Drizzle ORM
- **Theme**: Dark navy + electric cyan, "Nexus AI" branding

## Features
- **Auth**: Session-based (express-session + SESSION_SECRET), roles: user / admin
- **Resume upload**: PDF/DOCX/TXT → extract text → detect role → ATS score → tailored questions
- **AI Interview**: 5 role-specific questions, voice recording (Web Speech API), per-answer scoring (TF-IDF similarity)
- **Results & History**: Score breakdown, correct answers comparison, all past sessions
- **Self Introduction**: Text/voice input → AI feedback (strengths, improvements, communication, suggested intro)
- **Aptitude Tests**: 12 tech roles, MCQ format, pass/fail with question review
- **Admin Panel**: Stats (users, interviews, avg score), user management (delete), all interviews view

## Key Files
- `artifacts/api-server/src/app.ts` — Express app with session middleware
- `artifacts/api-server/src/routes/` — auth, resume, interview, aptitude, admin
- `artifacts/api-server/src/lib/scoring.ts` — TF-IDF scoring, role detection, intro analysis
- `artifacts/api-server/src/data-*.json` — questions, answers, aptitude, resume feedback
- `artifacts/ai-interview/src/App.tsx` — React Router with wouter
- `artifacts/ai-interview/src/pages/` — all 13 pages
- `artifacts/ai-interview/src/components/layout.tsx` — sidebar nav with auth guard
- `lib/api-client-react/src/custom-fetch.ts` — fetch with credentials:include for sessions
- `lib/db/src/schema/index.ts` — users + interview_results tables

## Database Tables
- `users` (id, username, password, role, created_at)
- `interview_results` (id, username, role, total_score, max_score, answered_count, total_questions, emotion_summary, questions, user_answers, scores, interview_date)

## Pages
| Path | Component | Description |
|------|-----------|-------------|
| `/` | Login | Auth check + login form |
| `/register` | Register | Registration with role selector |
| `/dashboard` | Dashboard | Resume upload + analysis + CTA |
| `/interview` | Interview | Voice recording + scoring |
| `/results` | Results | Latest interview results |
| `/history` | History | All past interviews |
| `/history/:id` | HistoryDetail | Full Q&A breakdown |
| `/self-intro` | SelfIntro | Introduction analysis |
| `/aptitude` | Aptitude | Role picker |
| `/aptitude/:slug` | AptitudeTest | MCQ test |
| `/aptitude/:slug/result` | AptitudeResult | Test results |
| `/admin` | AdminDashboard | Stats + recent activity |
| `/admin/users` | AdminUsers | User management |
| `/admin/interviews` | AdminInterviews | All interviews |

## Scoring Logic
Role detection: keyword matching against 35 tech roles
Answer scoring: semantic similarity (50%) + keyword overlap (40%) + length ratio (10%) → score 0–5
ATS score: matched skills / total role skills × 100
