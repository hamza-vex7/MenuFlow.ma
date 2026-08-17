# MenuFlow

SaaS menu digital pour restaurants marocains — QR code, menu public, commandes WhatsApp.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS
- Prisma + SQLite (local) / PostgreSQL-ready schema
- Auth sessions (JWT cookie + bcrypt)
- Recharts, QRCode, Zod, React Hook Form-ready validations
- Local file uploads (`public/uploads`)

## Quick start

```bash
npm install
npm run db:setup
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo accounts

| Role  | Email               | Password    |
|-------|---------------------|-------------|
| Owner | demo@menuflow.app   | Demo1234!   |
| Admin | admin@menuflow.app  | Admin1234!  |

Public menu: [http://localhost:3000/menu/le-petit-cafe](http://localhost:3000/menu/le-petit-cafe)

## Environment

Copy `.env.example` to `.env`:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="change-me-to-a-long-random-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Optional later:

- `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — live billing
- Supabase vars — optional migration path for auth/storage

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:push` | Apply Prisma schema |
| `npm run db:seed` | Seed demo data |
| `npm run db:setup` | Push + seed |

## Features

- Register / login / logout with protected routes
- Restaurant onboarding wizard
- Menu categories & products CRUD + image upload
- Public mobile-first menu with cart & WhatsApp deep link
- QR code generation (PNG/SVG/print/copy link)
- Orders, customers, analytics (real DB events)
- Subscription plans (Free / Pro / Business)
- Admin panel (ADMIN role)
- Dark mode (light / dark / system)
- FR default UI (EN/AR i18n helpers ready)

## Production notes

- Change `AUTH_SECRET` before deploy
- Point `DATABASE_URL` to PostgreSQL and update `provider` in `prisma/schema.prisma`
- Set `NEXT_PUBLIC_APP_URL` to your domain (QR links depend on it)
- Configure Stripe keys for real payments
