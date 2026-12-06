# Bookar

**Online car rental and booking system** — customers search real availability, book with automatic overlap protection, pay (simulated), cancel and review; administrators manage the fleet, bookings, customers and reports.

Built with **SvelteKit 3**, **Svelte 5**, **TypeScript**, **Tailwind CSS 4**, **Drizzle ORM** and **SQLite**.

![SvelteKit](https://img.shields.io/badge/SvelteKit-3-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)
![Status](https://img.shields.io/badge/status-academic_prototype-orange)

> **Academic prototype.** Payments are simulated, there is no email/SMS, and the app runs as a single branch. See [Scope and limitations](#scope-and-limitations) and [Security notes](#security-notes) before using it for anything real.

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Demo accounts](#demo-accounts)
- [Available scripts](#available-scripts)
- [Configuration](#configuration)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Security notes](#security-notes)
- [Scope and limitations](#scope-and-limitations)
- [Roadmap](#roadmap)
- [Documentation](#documentation)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Features

### Customer

- Register, sign in, and reset a password (simulated — no email is sent)
- Search the fleet by pick-up/return dates, vehicle type and location
- Vehicle pages with price, plate, seats, transmission, fuel, rating and reviews
- Calendar that disables past dates and dates already booked for that vehicle
- Booking with **server-side overlap validation** — the same car cannot be double-booked
- Confirmation page with a reference (e.g. `BK-1050`)
- Simulated payment with **Paid / Unpaid / Refunded** status
- **My bookings**: view, cancel (paid bookings are refunded), and review a completed rental
- One review per completed booking; reviews appear on the vehicle page

### Administrator

- Role-protected dashboard (`admin` only; customers are redirected home)
- Live overview: revenue, bookings, fleet utilisation, customers, charts, latest bookings
- **Fleet CRUD**: add, edit and remove vehicles; removal is blocked while bookings exist
- **Bookings**: filter by status, search, update status, create a booking for a customer, export CSV
- **Customers**: search, expand booking history, lifetime spend, export CSV
- **Reports**: vehicle availability, booking summary, revenue, date-range filter
- **Settings**: business profile, currency/locations/notification defaults, persisted in the database

## Tech stack

| Layer | Choice |
|---|---|
| Framework | SvelteKit 3 + Svelte 5 (runes) |
| Language | TypeScript 6 |
| Styling | Tailwind CSS 4 |
| Database | SQLite via `better-sqlite3` |
| ORM / migrations | Drizzle ORM + Drizzle Kit |
| Auth | HMAC-signed session cookie, scrypt password hashing |
| Icons | Lucide (`@lucide/svelte`) |
| Build / adapter | Vite 8 + `@sveltejs/adapter-node` |

## Quick start

**Requirements:** Node.js 20 or later, npm.

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env        # Windows: copy .env.example .env
# then edit .env and replace SESSION_SECRET

# 3. Create the database tables
npm run db:push

# 4. Load demo vehicles, users and bookings
npm run db:seed

# 5. Run the dev server
npm run dev
```

Open **http://localhost:5173**.

`db:seed` wipes the existing users, vehicles, bookings and payments, then inserts the demo data. It is safe to re-run while developing; never run it against data you want to keep.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@bookar.io` | `admin123` |
| Customer | `amara.okafor@mail.com` | `customer123` |

The full customer list is in `scripts/seed.ts`. All seeded accounts are demo-only — change them before deploying.

## Available scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server on port 5173 |
| `npm run build` | Production build (adapter-node → `build/`) |
| `npm start` | Run the production server (`node build`) |
| `npm run preview` | Preview the build with Vite |
| `npm run check` | `svelte-check` — TypeScript and Svelte diagnostics |
| `npm run db:push` | Push the schema to SQLite (development) |
| `npm run db:generate` | Generate SQL migrations from the schema |
| `npm run db:migrate` | Apply pending SQL migrations (use in production) |
| `npm run db:seed` | Reset and load demo data |
| `npm run db:inspect` | Print a table: `npm run db:inspect -- bookings` |
| `npm run db:studio` | Open Drizzle Studio |

## Configuration

Environment variables are read through `src/env.ts` (Kit's private env module).

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_FILE` | `./bookar.db` | Path to the SQLite database file. In production use an absolute path on a persistent disk. |
| `SESSION_SECRET` | `dev-secret-change-me` | Signs the session cookie. **Must** be a long random value in production. |
| `ORIGIN` | — | **Production only.** The public URL, e.g. `https://bookar.example.com`. Required by adapter-node for form POST/CSRF checks; without it, form actions return 403. |
| `PORT` | `3000` | Port for the production Node server. |
| `HOST` | `0.0.0.0` | Bind address for the production Node server. |

Generate a secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

`.env` is git-ignored; only `.env.example` is committed. `*.db` files are ignored too, so the development database is never pushed.

## How it works

### Booking availability

A vehicle is unavailable when an existing booking overlaps the requested range with a **blocking** status (`pending`, `confirmed`, `active`):

```
existing.startDate < requested.end AND existing.endDate > requested.start
```

Both comparisons must be true, which also makes back-to-back rentals legal (return on the same day as the next pick-up). Cancelled and completed bookings do not block. The check runs on the server, not only in the calendar UI.

### Price and duration

```
days  = max(1, round((end - start) / 86_400_000))
total = dailyRate × days
```

### Vehicle status

A vehicle is `rented` while a blocking booking covers today; otherwise it is `available`. A manual `maintenance` status is never overwritten. This is recalculated after bookings are created, cancelled or updated.

### Authentication and roles

- Passwords are hashed with **scrypt** and a random per-user salt (`scrypt$salt$hash`).
- The session cookie contains base64url JSON plus an HMAC-SHA256 signature — stateless, `HttpOnly`, `SameSite=Lax`, 7 days.
- `src/hooks.server.ts` guards routes: `/dashboard*` requires an `admin`; `/account*` requires any signed-in user.

### Payments and refunds

Payment is **simulated**: clicking **Pay now** writes a `paid` payment row. Cancelling a booking sets the booking to `cancelled` and flips any `paid` payment to `refunded`. No gateway or card data is involved.

## Project structure

```
src/
  routes/
    +page.svelte              # landing page + availability search
    vehicles/[id]/            # vehicle detail, calendar, booking action
    booking/[id]/             # confirmation, simulated payment
    account/                  # My bookings, cancel, review
    login/ register/          # auth pages
    forgot-password/          # simulated reset
    dashboard/                # admin area
      bookings/               # list, status update, new booking, CSV export
      vehicles/               # fleet CRUD
      customers/              # customers + history + CSV export
      reports/                # availability, summary, revenue
      settings/               # persisted business settings
  lib/
    components/               # nav, footer, date picker, charts, cards
    server/                   # db, schema, auth, bookings, payments,
                              # vehicle status, reviews, admin/reports
    data.ts                   # types + seed data
    status.ts                 # badge labels and tones
  hooks.server.ts             # session loading + route guards
scripts/
  seed.ts                     # demo data
  inspect.ts                  # table inspector
  md2docx.py                  # appendix Markdown → Word converter
docs/                         # project brief, appendices (md + docx)
drizzle/                      # generated SQL migrations
```

## Deployment

The project uses **`@sveltejs/adapter-node`**, so it deploys as a normal Node server.

**Why Node and not Vercel/Netlify?** The database is a local SQLite file. Serverless platforms have an ephemeral, read-only filesystem, so the database would reset or fail. Use a host with a persistent disk/volume. To deploy serverlessly you would first switch to a hosted database (Turso/libSQL, Postgres, etc.) and change the adapter.

### 1. Build and run anywhere

```bash
npm ci
npm run build
npm run db:migrate          # apply migrations to the production database
SESSION_SECRET="<long-random-value>" \
DATABASE_FILE="/var/data/bookar.db" \
ORIGIN="https://your-domain.example" \
PORT=3000 \
npm start
```

Then put a reverse proxy (Caddy, Nginx, the platform's router) in front and serve over HTTPS.

### 2. Database and first-run data

- `DATABASE_FILE` must point at a **persistent** location. In the example above, `/var/data` is a mounted disk.
- Apply schema changes with `npm run db:migrate` (uses `drizzle/` migrations). `db:push` is for development only.
- Migrations create empty tables. To get an administrator account you must either:
  - run `npm run db:seed` **once** on a fresh demo deployment (this loads demo vehicles, customers, bookings and the `admin@bookar.io` account — it wipes existing data), or
  - insert your own admin row / build a bootstrap script before opening the site.
- After the first deploy, change the demo passwords. There is no "change password" page while signed in; use **Forgot password?** on the login page (it resets immediately and sends no email).

### 3. Render (example)

1. **New → Web Service**, connect this repository.
2. Runtime: **Node**; build command:

   ```
   npm ci && npm run build
   ```

   Pre-deploy command (runs on the mounted disk before the new instance goes live):

   ```
   npm run db:migrate
   ```

   Start command:

   ```
   npm start
   ```

3. Environment variables:

   | Key | Value |
   |---|---|
   | `SESSION_SECRET` | output of the secret command above |
   | `DATABASE_FILE` | `/var/data/bookar.db` |
   | `ORIGIN` | `https://<your-service>.onrender.com` |
   | `NODE_VERSION` | `22` |

4. Add a **persistent disk** mounted at `/var/data` (SQLite lives there).
5. Optional, once, from the Render shell: `npm run db:seed` (demo data only; wipes tables).
6. Redeploy.

### 4. Railway / Fly.io / VPS

The same three requirements apply everywhere:

- **Build:** `npm ci && npm run build`
- **Release / start:** `npm run db:migrate && npm start` (or run migrations as a separate release step)
- **Mount a volume** for the database and set `DATABASE_FILE` to a path inside it.

On Fly.io, create a volume (`fly volumes create data --size 1`) and mount it at `/data`, then set `DATABASE_FILE=/data/bookar.db`. On a VPS, run `npm start` under `systemd`, `pm2` or Docker, and keep `build/`, `node_modules/`, `drizzle/` and the database file on disk.

### 5. Docker note

A container works if you mount a volume and set the same variables. `better-sqlite3` is a native module, so build on the same OS/architecture you run (a Debian-based `node:22-slim` image is the safe choice) and run migrations before starting the server.

### Post-deploy checklist

- [ ] `SESSION_SECRET` is long, random and not the development default
- [ ] `ORIGIN` matches the public URL exactly (scheme + host, no trailing slash)
- [ ] `DATABASE_FILE` is on a persistent volume, and the volume is backed up
- [ ] Demo accounts/passwords changed or removed
- [ ] HTTPS enabled
- [ ] `npm run db:seed` not run against real data
- [ ] `npm run db:migrate` part of the release process

## Security notes

This is coursework, not a hardened product:

- **Payments are simulated.** No gateway, no card data, no PCI scope.
- **Password reset is unverified.** Anyone who knows an account email can set a new password via `/forgot-password`. A real system needs an emailed, expiring token.
- **Sessions cannot be revoked.** The cookie is stateless; changing a password does not invalidate existing sessions until they expire.
- **No rate limiting** on login or reset.
- **Seeded credentials** are public in this repository.
- **Booking race condition:** availability is checked and then inserted in separate statements. A production system should do both in one transaction or use a database constraint.

## Scope and limitations

- Payment is simulated; no payment gateway.
- No email or SMS notifications — confirmations and resets are on-screen only.
- Single branch. Pick-up and drop-off points may differ, but there is no multi-location inventory.
- Vehicle images are URLs, not uploads.
- No automated test suite; verification was manual (see Appendix B).
- Reports are on-screen only; CSV export exists for bookings and customers.

## Roadmap

- [ ] Real payment gateway (Midtrans / Xendit)
- [ ] Email/SMS notifications and expiring password-reset tokens
- [ ] Automated tests for the overlap rule and booking flow
- [ ] Multi-branch support with location-aware availability
- [ ] Vehicle image uploads and a media library
- [ ] Printable/PDF reports
- [ ] Session table / token versioning for revocation

## Documentation

- [`docs/project-brief.md`](docs/project-brief.md) — scope, features, data model
- [`docs/appendix-a-user-manual.md`](docs/appendix-a-user-manual.md) — customer and admin guide (`.docx` available)
- [`docs/appendix-b-uat.md`](docs/appendix-b-uat.md) — UAT questionnaire and results (`.docx` available)
- [`docs/appendix-d-pseudocode.md`](docs/appendix-d-pseudocode.md) — core algorithms (`.docx` available)
- `docs/appendices-combined.docx` — all appendices in one Word document

## Troubleshooting

**`npm run db:seed` fails with a missing table** — run `npm run db:push` (dev) or `npm run db:migrate` (prod) first.

**Port 5173 / 3000 already in use** — stop the other process, or start with `PORT=3001 npm start`.

**Form actions return 403 in production** — `ORIGIN` is missing or does not match the public URL exactly.

**PowerShell 5.1 rejects `&&`** — run the commands one per line.

**Login works but the session drops after restart** — `SESSION_SECRET` changed; cookies signed with the old secret are invalid.

**SQLite "readonly database"** — `DATABASE_FILE` points somewhere the process cannot write, or the persistent disk is not mounted.

## License

Academic coursework (CPP401). Not licensed for commercial use. Add a `LICENSE` file if you want the terms to be explicit.

## Acknowledgements

- [SvelteKit](https://svelte.dev/docs/kit) and [Svelte](https://svelte.dev)
- [Drizzle ORM](https://orm.drizzle.team)
- [Tailwind CSS](https://tailwindcss.com)
- [Lucide](https://lucide.dev) icons
- Layout inspiration: Booking.com / Kayak
