# DigiSlash Conversion CRM — Developer Handover Guide

## 1. Overview
Multi-tenant agency Conversion CRM built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **PostgreSQL 16**, deployed via **Docker Compose** behind **Traefik** (Coolify-managed).

- **Production Domain:** `https://crm.digislashagency.com`
- **Production VPS:** `187.53.134.49` (Hostinger, Ubuntu 24.04 LTS)
- **Server Project Path:** `/opt/conversion-crm`
- **Docker Containers:** `crm-app` (Next.js standalone, port `3000`) and `crm-postgres` (PostgreSQL 16, volume `crm_pgdata`)

> **Important VPS Warning:** This server also hosts **Coolify**, **Traefik (`coolify-proxy`)**, and other production apps/databases. Only manage `crm-app` and `crm-postgres` inside `/opt/conversion-crm`. Do **not** restart, stop, or remove `coolify-proxy` or unrelated containers.

---

## 2. Tech Stack & Key Files
- **Frontend/Backend:** Next.js `14.2.13` (App Router, `output: 'standalone'`), React 18, TypeScript 5.6, Tailwind CSS 3.4, `lucide-react`
- **ORM & DB:** Prisma (`5.19` in `package.json`, `5.22` generated in Docker) + PostgreSQL 16
- **Auth:** Custom HMAC-SHA256 signed session cookie (`crm_session`) with Node.js `scrypt` password hashing (`src/lib/auth.ts`)

```text
conversion-crm/
├── Dockerfile              # Multi-stage Node 20 Alpine build (standalone output)
├── docker-compose.yml      # crm-db + crm-app services & Traefik HTTPS labels
├── entrypoint.sh           # Runs prisma db push, seed, and starts server.js
├── prisma/
│   ├── schema.prisma       # Multi-tenant schema (Organization, User, Lead, Task, etc.)
│   └── seed.js             # Idempotent seed script
├── scripts/
│   └── deploy-client.sh    # Turnkey DFY white-label installer for client VPS
└── src/
    ├── middleware.ts       # Auth guard & public/landing redirects
    ├── components/         # AppShell (responsive sidebar/drawer), LeadDrawer, UserProfileFooter
    ├── lib/                # auth.ts, db.ts, scoring.ts, utils.ts
    └── app/
        ├── page.tsx        # Conversion Cockpit dashboard
        ├── landing/        # Public SaaS landing page + ROI calculator
        ├── login/          # Login screen
        ├── register/       # Self-service SaaS org registration (14-day trial)
        ├── billing/        # Subscription plans & upgrade flow
        ├── leads/          # Lead directory & ingestion modal
        ├── pipeline/       # Deal Kanban pipeline
        ├── inbox/          # Unified 2-way omnichannel inbox
        ├── tasks/          # In-house ClickUp-style Task Matrix (List + Board view, +15 pts)
        ├── team/           # Win-Win Scoreboard
        ├── commissions/    # Tiered commission payouts (8% / 10% / 12%)
        ├── analytics/      # Funnel & marketing attribution
        ├── integrations/   # Embeddable tracker & webhook setup
        ├── settings/       # Org profile, team & roles, SLA, commissions, security, API keys
        ├── quote/[token]/  # Public client proposal view & acceptance
        ├── tracker.js/     # Embeddable lead capture script route
        └── api/            # REST API routes (auth, leads, tasks, inbox, billing, webhooks, etc.)
```

---

## 3. Environment Variables
Configured in `docker-compose.yml` (recommended to refactor into `.env` on the server):
- `DATABASE_URL` — PostgreSQL connection string (`crm-db:5432`)
- `NEXT_PUBLIC_APP_URL` — Public base URL (`https://crm.digislashagency.com`)
- `NEXT_PUBLIC_API_KEY` — Lead ingestion API key
- `META_VERIFY_TOKEN` — Meta/Facebook webhook verification token
- `SESSION_SECRET` — HMAC secret for session cookies (**currently has a fallback in `src/lib/auth.ts`; set a strong env var in production**)
- `HOSTNAME` — Set to `"::"` inside Docker

---

## 4. Local Development
Requires **Node.js 20+** and a PostgreSQL instance.

```bash
npm install
# Set DATABASE_URL in .env pointing to your local Postgres
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

---

## 5. Production Deployment & Backups

### Back up the database first
```bash
ssh <user>@187.53.134.49
cd /opt/conversion-crm
docker exec crm-postgres pg_dump -U crm_user conversion_crm > backup_$(date +%F_%H%M).sql
```

> **Schema Warning:** `entrypoint.sh` runs `npx prisma db push --accept-data-loss` on every container startup. Always back up the database before modifying `prisma/schema.prisma` and consider switching to `prisma migrate deploy` for safer production migrations.

### Rebuild and deploy
```bash
cd /opt/conversion-crm
docker compose build crm-app && docker compose up -d crm-app
docker logs --tail 50 crm-app
```

---

## 6. Recommended Next Improvements (Security & Quality)
1. Move hardcoded credentials/tokens out of `docker-compose.yml` and `prisma/seed.js` into a `.env` file (not committed to Git).
2. Set a strong `SESSION_SECRET` environment variable and remove the hardcoded fallback in `src/lib/auth.ts`.
3. Rotate database password, API key, and Meta verify token after handover.
4. Initialize a **private Git repository** for version control and replace `prisma db push --accept-data-loss` in `entrypoint.sh` with proper Prisma migrations.
5. Note: `src/app/api/tasks/route.ts` handles in-house task management and awards/reverts `+15` gamification points directly tied to `/team` and `/commissions`.
