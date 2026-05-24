# App Architecture

DirtNap CRM — single-page React + TypeScript app. All data lives in IndexedDB
via Dexie. No backend.

## Stack

- **Vite 5** — build / dev server
- **React 18** + **react-router-dom 6** — SPA
- **TypeScript** (strict)
- **Tailwind CSS** + custom design tokens (brand blue + ink grays)
- **Dexie 4** + **dexie-react-hooks** — IndexedDB
- **Lucide React** — icons
- **Vitest** + **fake-indexeddb** — unit tests

## File map

```
/
├── index.html                    Entry HTML
├── package.json                  Scripts: dev, build, preview, lint, test
├── vite.config.ts                Vite + Vitest config
├── tailwind.config.js            Theme tokens (brand, ink palettes)
├── postcss.config.js             Tailwind + autoprefixer
├── tsconfig*.json                TS config (strict, JSX preserve)
├── public/favicon.svg            Drop icon
└── src/
    ├── main.tsx                  React entry, mounts <App /> in BrowserRouter
    ├── App.tsx                   Route map (all routes pass through <Layout />)
    ├── index.css                 Tailwind layers + .card / .btn / .field / print CSS
    ├── types.ts                  Customer, Service, Quote, Invoice, Job, Photo, Settings
    ├── db.ts                     Dexie schema (one DB: dirtnap-crm)
    ├── test-setup.ts             Adds fake-indexeddb for vitest
    │
    ├── components/
    │   ├── Layout.tsx            Sidebar (md+) / bottom nav (mobile); seeds demo data on first launch
    │   ├── PageHeader.tsx        Title + subtitle + action slot
    │   ├── EmptyState.tsx        Standard empty-list card
    │   ├── Modal.tsx             Centered modal with esc/backdrop close
    │   ├── StatusBadge.tsx       QuoteStatusBadge / InvoiceStatusBadge / JobStatusBadge
    │   ├── CustomerPicker.tsx    <select> bound to customers table
    │   ├── LineItemsEditor.tsx   Quote/invoice line-item table with service-catalog picker
    │   └── PhotoThumb.tsx        Renders a Blob as <img> via object URL (with cleanup)
    │
    ├── data/
    │   ├── repo.ts               All write operations: createCustomer, updateQuote, addPayment, addPhoto, etc.
    │   │                         Also: getSettings / saveSettings, convertQuoteToInvoice, cascade deletes.
    │   ├── seed.ts               First-launch demo data (3 customers, 5 services, 1 quote, 1 invoice, 1 job).
    │   └── repo.test.ts          Tests for cascade delete, quote→invoice, payments.
    │
    ├── pages/
    │   ├── Dashboard.tsx         KPI stats + upcoming jobs + unpaid invoices + open quotes
    │   ├── Customers.tsx         Search + list
    │   ├── CustomerEdit.tsx      New / edit form (delete cascades quotes/invoices/jobs/photos)
    │   ├── CustomerDetail.tsx    Contact card + lists of jobs/quotes/invoices for this customer
    │   ├── Quotes.tsx            Status-filtered list
    │   ├── QuoteEdit.tsx         Customer picker + line items + tax/discount + totals
    │   ├── QuoteDetail.tsx       Printable view + status buttons + "To invoice" + "Schedule"
    │   ├── Invoices.tsx          Status-filtered list (with "Unpaid" virtual filter)
    │   ├── InvoiceEdit.tsx       Mirror of QuoteEdit + due date
    │   ├── InvoiceDetail.tsx     Printable view + payments list + record-payment modal
    │   ├── Schedule.tsx          Day / Week / List views over jobs
    │   ├── JobEdit.tsx           Title, customer, datetime, duration, address, notes
    │   ├── JobDetail.tsx         Job info + status controls + before/after photo grids
    │   └── Settings.tsx          Business info form + service catalog CRUD + backup/import/wipe
    │
    └── utils/
        ├── id.ts                 newId(prefix), nowIso()
        ├── format.ts             Money / date / time formatters + date helpers
        ├── calc.ts               lineSubtotal, computeTotals, amountPaid, balanceDue
        ├── numbering.ts          nextQuoteNumber, nextInvoiceNumber (Q-YYYY-NNNN / INV-YYYY-NNNN)
        ├── image.ts              compressImage — JPEG-encode + resize to ≤1600px
        ├── backup.ts             exportBackup / importBackup (photos base64-embedded)
        └── calc.test.ts          Tests for totals, payments, edge cases
```

## Data model (Dexie tables)

```
customers   id, name, email?, phone?, address?, city?, state?, zip?, propertyNotes?, tags[], createdAt, updatedAt
services    id, name, description?, defaultPrice, unit?, createdAt
quotes      id, number (Q-YYYY-NNNN), customerId, status, issuedAt, expiresAt?, lineItems[], notes?, taxRate, discount, ...
invoices    id, number (INV-YYYY-NNNN), customerId, quoteId?, status, issuedAt, dueAt?, lineItems[], notes?, taxRate, discount, payments[], ...
jobs        id, title, customerId, quoteId?, invoiceId?, status, scheduledAt, durationMinutes?, address?, notes?, ...
photos      id, jobId, kind (before/after/other), blob (compressed JPEG), caption?, createdAt
settings    id="settings" (singleton): businessName, ownerName, phone, email, address, taxRate, currency, terms, dueDays, validDays, tagline
```

## Key flows

- **First launch** — Layout effect checks if DB is empty; if so, prompts to load demo data.
- **Customer delete** — Cascade: jobs.where customerId → photos for those jobs → quotes / invoices for customer → customer.
- **Quote → Invoice** — `convertQuoteToInvoice` clones line items (new IDs), links `invoice.quoteId`, sets default due date from settings.
- **Payment posting** — `addPayment` appends to invoice.payments; UI then auto-flips status to `partial` or `paid` based on `balanceDue`.
- **Photos** — Uploaded files run through `compressImage` (HTML canvas, JPEG 0.82 quality, ≤1600px) before being stored as Blob.
- **Backup** — `exportBackup` serializes every table; photos are base64-encoded inline so the JSON file is portable.

## Routing

```
/                       Dashboard
/customers              list
/customers/new          create
/customers/:id          detail
/customers/:id/edit     edit
/quotes  /quotes/new  /quotes/:id  /quotes/:id/edit
/invoices /invoices/new /invoices/:id /invoices/:id/edit
/schedule               day/week/list view of jobs
/jobs/new /jobs/:id  /jobs/:id/edit
/settings
```

Any unknown route redirects to `/`.

## Print

`@media print` rules in `src/index.css` hide elements marked `.no-print`
(navigation, action buttons). Quote and invoice detail pages render a
printable document — the user prints to PDF from the browser.
