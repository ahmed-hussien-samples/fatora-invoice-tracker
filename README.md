# Fatora: Invoice & Client Tracker (sample project)

A sample project, not client work. Demo data only.

Next.js 15 (App Router) + TypeScript, Tailwind CSS v4, shadcn/ui-style components (Radix), react-hook-form + Zod, next-intl (English and Arabic RTL), next-themes (light/dark), jsPDF for PDF export. Data is a local JSON file store (`data/db.json`, seeded on first run).

## Features
- Create, edit, delete clients
- Build invoices with line items, tax, live totals
- Draft / Sent / Paid, with Overdue computed from due date
- Dashboard: outstanding, overdue, paid this month, 6-month revenue
- Export invoice as PDF (English layout)
- English + Arabic (RTL), light + dark mode

## Run
    npm install
    npm run dev      # http://localhost:3000/en or /ar

## Free hosting note
The JSON store writes to disk, so it suits local use. For Vercel's free tier, swap `lib/store.ts` for a free Postgres/SQLite (Turso, Neon) or keep it as a read-only demo.
