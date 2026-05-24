# DirtNap CRM — Product Requirements

## Vision

A lightweight, mobile-friendly CRM for **DirtNap Pressure Washing** — a personal
pressure washing business. It plays the same role QuoteIQ does for service
businesses: keep track of customers, send quotes, turn them into invoices,
schedule jobs, and document work with before/after photos. The whole app runs
in the browser with no backend — data lives in IndexedDB on whatever device
the owner uses, with JSON backup/restore for safety.

## Features

| Feature | Description | Status | Priority |
|---------|-------------|--------|----------|
| Dashboard | Home view with revenue this month, outstanding balance, today's jobs, customer count, upcoming jobs, unpaid invoices, open quotes | done | must-have |
| Customers | Search, add, edit, delete. Contact info, address, property notes, tags. Click-to-call / email / map | done | must-have |
| Service catalog | Reusable services with default price + unit, used to populate quote/invoice line items | done | must-have |
| Quotes | Create, edit, status flow (draft → sent → accepted/declined/expired), line items, discount, tax, terms, print | done | must-have |
| Invoices | Create from scratch or convert a quote. Status flow, line items, due date, payments, balance due, print | done | must-have |
| Payments | Record cash / check / card / transfer payments against an invoice. Auto status (partial / paid) | done | must-have |
| Scheduling | Day / Week / List views for jobs. Date + time, duration, address, notes. Status flow scheduled → in progress → completed | done | must-have |
| Photos per job | Multiple before/after photos per job, auto-resized, captions, delete | done | must-have |
| Business settings | Business name, owner, phone, email, address, tax rate, currency, due-days, quote/invoice terms, tagline | done | must-have |
| Backup / restore | JSON export (with photos), JSON import (replaces all data), wipe-all | done | must-have |
| Print-friendly quotes/invoices | Browser print → PDF works cleanly (hides navigation, prints document only) | done | must-have |
| Mobile bottom nav | Six-tab bottom navigation for phone use; collapses to sidebar on desktop | done | must-have |
| Demo seed | First-launch prompt loads sample customers / services / quote / invoice / job | done | nice-to-have |

## Planned (v1.1+)

| Feature | Description | Status | Priority |
|---------|-------------|--------|----------|
| Customer portal links | Public read-only URL per quote/invoice | planned | nice-to-have |
| Email quote/invoice from app | mailto: prefilled body with totals & link | planned | nice-to-have |
| Recurring jobs | Templates for repeat customers (e.g. quarterly soft-wash) | planned | nice-to-have |
| Expense / supply tracking | Log mix, fuel, equipment | planned | future |
| Cloud sync option | Optional Supabase sync for multi-device | planned | future |
| Map-based route planning | Drag-to-order daily jobs on a map | planned | future |

## User Flows

### Primary flow — booking a job
1. Customer requests work → open app → **Customers → New** → save contact + property notes.
2. From customer detail → **Quote** → add line items from the service catalog → adjust → save.
3. After approval → on quote detail tap **To invoice** (or **Schedule**) → quote is marked accepted and an invoice is created.
4. Schedule the job — set date/time, address auto-fills from customer.
5. On site → open job → snap **Before** photos.
6. Mark **In progress** → finish → snap **After** photos → mark **Completed**.
7. Send invoice → record payments as they come in. Balance / status auto-update.

### Secondary flows
- Convert an existing quote to an invoice from quote detail.
- Filter quotes / invoices by status (all, draft, sent, accepted, paid, unpaid, etc.).
- Backup all data (JSON file with embedded photos) from Settings → import on a new device.

## Technical Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Platform | Mobile-friendly web app (PWA-ready) | Works on phone in browser; single codebase; deploys free |
| Framework | React 18 + TypeScript via Vite | Fast dev loop, lean output, easy for AI to maintain |
| Styling | Tailwind CSS | Mobile responsive utilities; consistent design system |
| Routing | React Router v6 | Standard SPA routing |
| Data layer | Dexie (IndexedDB) + dexie-react-hooks | Reactive queries, real DB in browser, supports Blobs for photos |
| Icons | Lucide React | Comprehensive, tree-shakable |
| PDF export | Browser print → PDF (print CSS) | No extra dep weight; works on iOS / Android |
| Photos | Stored as compressed JPEG Blobs in IndexedDB, max 1600px on long edge | Keeps DB small for personal use |
| Tests | Vitest + fake-indexeddb | Covers calc + repo logic |

## Out of Scope (v1)

- No multi-user / multi-device sync (data is local to each browser; use export/import to move between devices).
- No login / accounts.
- No payment processing — payments are recorded manually, not collected through the app.
- No SMS / email automation — the app shows tap-to-call, tap-to-email, but does not send anything itself.
- No accounting / tax filing — track totals but no integrations.
- No Android / iOS native app — installable as a PWA only.

## Milestones

### v1.0 (MVP) — shipped
- [x] Customers CRUD
- [x] Service catalog
- [x] Quotes (with line items, discount, tax, terms, print)
- [x] Invoices + payments
- [x] Job scheduling (day / week / list)
- [x] Before/after photos
- [x] Dashboard
- [x] Settings + backup/restore

### v1.1 (next)
- [ ] Recurring job templates
- [ ] Customer portal links (read-only public URL)
- [ ] mailto: send for quotes & invoices
