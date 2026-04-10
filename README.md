# CAFlow — Practice Management for Indian CAs

Structured document collection, case tracking, and client management — built for Indian Chartered Accountants. Replaces WhatsApp chaos with an organized system.

## ⚡ What's new in Phase 2

**🐛 Critical bugfix:** Onboarding flow was failing because the Clerk session token wasn't being attached to API calls on the onboarding page (it ran outside the AuthGuard). Fixed with a new `ClerkTokenBridge` component that wires the token at the top of the app tree.

**✨ New modules:**
- **Clients** — Full CRUD with search, filters, pagination, detail page
- **Cases** — Kanban board (drag-and-drop), list view, auto-checklist from templates
- **Dashboard** — Now uses real data from the database (not mocks)

## Tech Stack

| Layer | Tech |
|-------|------|
| **Frontend** | React 18 + Vite + TypeScript + Tailwind + Radix |
| **Backend** | Hono.js + Node.js + TypeScript |
| **Database** | Supabase (Postgres) + Drizzle ORM + RLS |
| **Auth** | Clerk |
| **Storage** | Cloudflare R2 |
| **Jobs** | Upstash QStash |
| **Email** | Resend |

## Project Structure

```
caflow/
├── apps/
│   ├── ca-portal/              # Main CA dashboard
│   │   └── src/
│   │       ├── app/            # App root, router
│   │       ├── components/     # Layout, shared components
│   │       ├── hooks/          # useAuthBridge, useDebounce
│   │       ├── modules/        # Feature modules (clients, cases)
│   │       │   ├── clients/    # API + hooks + modal
│   │       │   └── cases/      # API + hooks + modal
│   │       ├── pages/          # Route pages
│   │       └── services/       # api.ts (axios + Clerk token)
│   └── client-portal/          # Stub for Phase 3
├── packages/
│   ├── types/                  # Shared TypeScript types
│   └── ui/                     # Shared UI primitives
├── server/
│   └── src/
│       ├── modules/            # auth, clients, cases, dashboard
│       ├── middleware/         # auth (Clerk), cors, errors
│       └── db/schema/          # Drizzle schema
└── .env.example
```

## Getting Started (GitHub Codespaces)

### 1. Install pnpm
```bash
npm install -g pnpm
```

### 2. Install dependencies
```bash
pnpm install
```

### 3. Set up environment variables
```bash
cp .env.example .env
```

Required values:

| Variable | Where to get it |
|----------|----------------|
| `DATABASE_URL` | Supabase → Settings → Database → **Transaction pooler** URI |
| `CLERK_SECRET_KEY` | Clerk Dashboard → API Keys → Secret key |
| `CLERK_PUBLISHABLE_KEY` | Clerk Dashboard → API Keys → Publishable key |
| `VITE_CLERK_PUBLISHABLE_KEY` | Same as `CLERK_PUBLISHABLE_KEY` |

### 4. Configure Clerk
1. Enable **Email** sign-in (Settings → Email, Phone, Username)
2. Enable **Google** OAuth (Settings → Social connections)
3. **Enable India (+91) in allowed countries** (Settings → Phone number → Allowed countries)
4. Phone numbers must be in E.164 format: `+919876543210`

### 5. Start dev servers
```bash
pnpm dev          # Runs server (:8005) + ca-portal (:5172) in parallel
```

Or individually:
```bash
pnpm dev:server   # Backend only
pnpm dev:portal   # Frontend only
```

### 6. Open in browser
- **CA Portal**: http://localhost:5172
- **API Health**: http://localhost:8005/health

## Build Phases

### ✅ Phase 1 — Foundation
- [x] Monorepo (pnpm workspaces)
- [x] Shared types package
- [x] Clerk auth (sign-in, sign-up, OTP, Google SSO)
- [x] 3-step onboarding wizard
- [x] Dashboard shell with sidebar
- [x] Supabase schema (10 tables, RLS, indexes, triggers)
- [x] Hono API server with Clerk middleware
- [x] Light/dark theme + responsive layout

### ✅ Phase 2 — Clients & Cases (current)
- [x] **Bugfix:** Onboarding token bridge
- [x] Client CRUD (list, search, filters, detail, add modal)
- [x] Case CRUD with kanban board (drag-and-drop)
- [x] Auto-checklist from service templates (ITR, GST, TDS, ROC, Audit)
- [x] Real dashboard data from API
- [x] Optimistic updates for kanban

### ⏳ Phase 3 — Documents & Portal
- [ ] Document upload with R2 presigned URLs
- [ ] Document verification workflow (accept/reject)
- [ ] Tokenized client portal (no login)
- [ ] Document request sender

### ⏳ Phase 4 — Fees, Calendar, Team
- [ ] Invoice generation + Razorpay
- [ ] Compliance calendar
- [ ] Team management (RBAC)
- [ ] Notification system

## API Routes (Phase 2)

### Auth
- `GET /api/auth/me` — Current user + workspace
- `POST /api/auth/onboarding` — Complete signup

### Clients
- `GET /api/clients` — List (paginated, searchable)
- `POST /api/clients` — Create
- `GET /api/clients/:id` — Detail with cases
- `PUT /api/clients/:id` — Update
- `DELETE /api/clients/:id` — Soft delete

### Cases
- `GET /api/cases` — List (filterable)
- `GET /api/cases/templates` — Service templates
- `POST /api/cases` — Create with auto-checklist
- `GET /api/cases/:id` — Detail with documents
- `PUT /api/cases/:id` — Update
- `PUT /api/cases/:id/status` — Quick status change (kanban)
- `DELETE /api/cases/:id` — Delete

### Dashboard
- `GET /api/dashboard` — Stats + deadlines + tasks

## Troubleshooting

**"Indian phone numbers not supported"**
→ In Clerk Dashboard → Phone number settings, add **India (+91)** to allowed countries.

**"Phone number must be E.164"**
→ Format: `+919876543210` (no spaces, no dashes).

**Onboarding hangs / 401 errors**
→ Make sure you pulled the latest code. The fix is in `apps/ca-portal/src/components/ClerkTokenBridge.tsx`.

**Database connection fails**
→ Use the Supabase **Transaction pooler** URI, not the Direct connection.

## License
Private — all rights reserved.
