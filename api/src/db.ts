import {neon} from '@neondatabase/serverless';
import {seed} from './seed';
import type {Client, Database, Invoice, InvoiceItem} from './types';

export type Sql = ReturnType<typeof neon>;

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS workspaces (
     id uuid PRIMARY KEY,
     invoice_seq int NOT NULL DEFAULT 1,
     created_at timestamptz NOT NULL DEFAULT now(),
     last_seen timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS clients (
     id text PRIMARY KEY,
     workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
     name text NOT NULL, company text, email text NOT NULL, phone text, address text, notes text,
     created_at date NOT NULL DEFAULT current_date
   )`,
  `CREATE INDEX IF NOT EXISTS clients_ws ON clients(workspace_id)`,
  `CREATE TABLE IF NOT EXISTS invoices (
     id text PRIMARY KEY,
     workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
     number text NOT NULL,
     client_id text NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
     status text NOT NULL CHECK (status IN ('draft','sent','paid')),
     issue_date date NOT NULL, due_date date NOT NULL, paid_at date,
     tax_rate numeric NOT NULL DEFAULT 0, notes text,
     created_at date NOT NULL DEFAULT current_date
   )`,
  `CREATE INDEX IF NOT EXISTS invoices_ws ON invoices(workspace_id)`,
  `CREATE TABLE IF NOT EXISTS invoice_items (
     id text PRIMARY KEY,
     invoice_id text NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
     position int NOT NULL,
     description text NOT NULL, quantity numeric NOT NULL, rate numeric NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS items_inv ON invoice_items(invoice_id)`
];

export async function migrate(sql: Sql) {
  for (const q of SCHEMA) await (sql as any).query(q);
}

const nn = (v: string | null | undefined) => v ?? null;

/** Insert a full workspace (seed data) in one transaction. */
export function insertDb(sql: Sql, ws: string, db: Database) {
  const q: any[] = [];
  const s = sql as any;
  const pre = (id: string) => `${ws.slice(0, 8)}_${id}`;
  q.push(s`INSERT INTO workspaces (id, invoice_seq) VALUES (${ws}, ${db.invoiceSeq}) ON CONFLICT (id) DO NOTHING`);
  for (const c of db.clients) {
    q.push(s`INSERT INTO clients (id, workspace_id, name, company, email, phone, address, notes, created_at)
      VALUES (${pre(c.id)}, ${ws}, ${c.name}, ${nn(c.company)}, ${c.email}, ${nn(c.phone)}, ${nn(c.address)}, ${nn(c.notes)}, ${c.createdAt})
      ON CONFLICT DO NOTHING`);
  }
  for (const i of db.invoices) {
    q.push(s`INSERT INTO invoices (id, workspace_id, number, client_id, status, issue_date, due_date, paid_at, tax_rate, notes, created_at)
      VALUES (${pre(i.id)}, ${ws}, ${i.number}, ${pre(i.clientId)}, ${i.status}, ${i.issueDate}, ${i.dueDate}, ${nn(i.paidAt)}, ${i.taxRate}, ${nn(i.notes)}, ${i.createdAt})
      ON CONFLICT DO NOTHING`);
    i.items.forEach((it, n) => {
      q.push(s`INSERT INTO invoice_items (id, invoice_id, position, description, quantity, rate)
        VALUES (${pre(i.id) + '_' + it.id}, ${pre(i.id)}, ${n}, ${it.description}, ${it.quantity}, ${it.rate})
        ON CONFLICT DO NOTHING`);
    });
  }
  return sql.transaction(q);
}

export async function ensureWorkspace(sql: Sql, ws: string) {
  const s = sql as any;
  const rows = await s`UPDATE workspaces SET last_seen = now() WHERE id = ${ws} RETURNING id`;
  if (rows.length === 0) await insertDb(sql, ws, seed());
}

export async function readDb(sql: Sql, ws: string): Promise<Database> {
  const s = sql as any;
  const [wsRows, clientRows, invRows, itemRows] = await sql.transaction([
    s`SELECT invoice_seq FROM workspaces WHERE id = ${ws}`,
    s`SELECT id, name, company, email, phone, address, notes, created_at::text AS created_at FROM clients WHERE workspace_id = ${ws} ORDER BY created_at, name`,
    s`SELECT id, number, client_id, status, issue_date::text AS issue_date, due_date::text AS due_date, paid_at::text AS paid_at, tax_rate::float8 AS tax_rate, notes, created_at::text AS created_at FROM invoices WHERE workspace_id = ${ws} ORDER BY issue_date, number`,
    s`SELECT it.id, it.invoice_id, it.description, it.quantity::float8 AS quantity, it.rate::float8 AS rate FROM invoice_items it JOIN invoices i ON i.id = it.invoice_id WHERE i.workspace_id = ${ws} ORDER BY it.invoice_id, it.position`
  ]) as any[][];
  const items = new Map<string, InvoiceItem[]>();
  for (const r of itemRows) {
    const list = items.get(r.invoice_id) ?? [];
    list.push({id: r.id, description: r.description, quantity: r.quantity, rate: r.rate});
    items.set(r.invoice_id, list);
  }
  const clients: Client[] = clientRows.map((r: any) => ({
    id: r.id, name: r.name, email: r.email, createdAt: r.created_at,
    ...(r.company ? {company: r.company} : {}), ...(r.phone ? {phone: r.phone} : {}),
    ...(r.address ? {address: r.address} : {}), ...(r.notes ? {notes: r.notes} : {})
  }));
  const invoices: Invoice[] = invRows.map((r: any) => ({
    id: r.id, number: r.number, clientId: r.client_id, status: r.status,
    issueDate: r.issue_date, dueDate: r.due_date, taxRate: r.tax_rate, createdAt: r.created_at,
    ...(r.paid_at ? {paidAt: r.paid_at} : {}), ...(r.notes ? {notes: r.notes} : {}),
    items: items.get(r.id) ?? []
  }));
  return {clients, invoices, invoiceSeq: (wsRows[0]?.invoice_seq as number) ?? 1};
}
