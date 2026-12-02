# Fatora: Invoice & Client Tracker (full-stack sample project)

A sample project, not client work. Demo data only.

**Live demo:** https://ahmed-hussien-samples.github.io/fatora-invoice-tracker/
**API:** https://fatora-api.ahmed-hussien-portfolio-587.workers.dev/api/health

## Stack
- **Frontend** (`web/`): React 19 + Vite + TypeScript, Tailwind CSS v4, shadcn/ui-style components (Radix), react-hook-form + Zod, React Router, English and Arabic (RTL), light and dark mode, jsPDF export.
- **Backend** (`api/`): Hono REST API on Cloudflare Workers, Zod validation, Neon serverless Postgres (tables: workspaces, clients, invoices, invoice_items).
- The frontend is a static site on GitHub Pages and talks to the API over HTTPS (CORS limited to the demo origin).

## How the demo works
Every browser gets its own anonymous workspace (a random ID stored in localStorage, sent as `X-Workspace`). The first visit seeds it with sample clients and invoices in Postgres. Changes persist across reloads on the same browser and are invisible to other visitors. There are no accounts, so do not enter real data.

## Features
Clients CRUD, invoices with line items and tax, Draft / Sent / Paid with Overdue computed from the due date, dashboard (outstanding, overdue, paid this month, 6-month revenue), PDF export (English layout).

## Run locally
    cd api && npm install && DATABASE_URL=postgres://... ADMIN_KEY=dev npm run dev   # http://localhost:8787
    curl -X POST localhost:8787/api/migrate -H 'X-Admin: dev'                        # create tables once
    cd web && npm install && VITE_API_URL=http://localhost:8787 npm run dev          # http://localhost:5173

## Deploy
- API: `cd api && wrangler secret put DATABASE_URL && wrangler secret put ADMIN_KEY && wrangler deploy`
- Web: `cd web && VITE_BASE=/fatora-invoice-tracker/ VITE_API_URL=<api url> npm run build`, then publish `dist/` (copy `index.html` to `404.html` for client-side routes).

The earlier Next.js version (local JSON store) is in the git history at commit 4712f1b.
