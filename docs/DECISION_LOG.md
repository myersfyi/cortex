# Decision Log

Architecture and engineering decisions with rationale. AI reads this before proposing changes to ensure it doesn't contradict prior decisions. AI also adds new entries here automatically after making decisions.

**Format**: Each entry has an ID, date, title, context, decision, and rationale.

---

## DEC-001: React SPA + Tailwind, no backend

**Date**: 2026-05-24

**Context**: Brand-new repo. User asked for "a CRM app like QuoteIQ for my personal pressure washing business." Single owner, mobile-first usage on a phone in the field, no team collaboration.

**Decision**: Build as a single-page React + TypeScript + Tailwind app via Vite. No server. All data lives in IndexedDB (Dexie) in whatever browser the owner uses.

**Rationale**:
- Mobile + desktop with one codebase.
- Deploys to any static host (Vercel / GitHub Pages / Netlify free tier) — zero ongoing cost.
- No login required, no shared state, no concurrency issues.
- The user explicitly chose "Mobile-friendly web app" + "Local-only browser storage" in onboarding.

**Trade-offs**: No cross-device sync. Mitigated by JSON export/import (with photos embedded) in Settings.

---

## DEC-002: Dexie over raw IndexedDB / localStorage

**Date**: 2026-05-24

**Context**: Need to store customers, services, quotes, invoices, jobs, photos. Photos are blobs and can exceed the ~5 MB localStorage cap.

**Decision**: Dexie 4 (with `dexie-react-hooks` for reactive `useLiveQuery`).

**Rationale**:
- IndexedDB is the only browser store that can hold image Blobs.
- Dexie gives ergonomic typed tables + transactions + live queries that automatically re-render React components on writes.
- Schema versioning is built in.

---

## DEC-003: Print-to-PDF instead of a PDF library

**Date**: 2026-05-24

**Context**: Quotes and invoices need a "send-able" document for customers.

**Decision**: Render a clean document in HTML and rely on the browser's "Print to PDF" feature, governed by a small `@media print` block that hides navigation and action buttons.

**Rationale**:
- Saves ~250 KB by skipping jsPDF / pdfmake.
- Works identically on iOS Safari, Android Chrome, and desktop.
- HTML output stays editable / themable.

**Revisit if**: Owner wants in-app "Send PDF" via mailto:, in which case we'll add jsPDF behind a setting.

---

## DEC-004: Quote → Invoice clones line items (new IDs), doesn't reference them

**Date**: 2026-05-24

**Context**: When a customer accepts a quote and we convert to an invoice, what's the relationship?

**Decision**: Clone the quote's line items into the invoice with new IDs. Keep a one-way `invoice.quoteId` reference for traceability. Editing the invoice never changes the quote.

**Rationale**: Quotes and invoices represent two different points in time. The owner may adjust line items on the invoice (add a scope change, apply a discount) without rewriting the historical quote.

---

## DEC-005: Photos are compressed to ≤1600px JPEG before storage

**Date**: 2026-05-24

**Context**: Photos taken from phone cameras are routinely 4–8 MB each. With multiple before/after shots per job, the IndexedDB store would balloon and exports would become huge.

**Decision**: Run every uploaded image through an HTML canvas resize to max 1600px on the long edge, encode as JPEG quality 0.82, then store the Blob in Dexie.

**Rationale**:
- 1600px is plenty for portfolio / proof-of-work use.
- Typical resulting size: 150-350 KB per photo.
- Keeps JSON backups reasonable (photos are base64-embedded).
