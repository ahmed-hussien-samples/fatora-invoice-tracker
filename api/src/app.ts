import {Hono} from 'hono';
import {cors} from 'hono/cors';
import {z} from 'zod';
import {neon} from '@neondatabase/serverless';
import {ensureWorkspace, insertDb, migrate, readDb} from './db';
import {seed} from './seed';

export type Env = {DATABASE_URL: string; ALLOWED_ORIGINS?: string};

const uuid = z.string().uuid();
const opt = (n: number) => z.string().trim().max(n).optional().or(z.literal(''));
const clientBody = z.object({
  name: z.string().trim().min(1).max(120),
  company: opt(120),
  email: z.string().trim().email().max(200),
  phone: opt(40),
  address: opt(200),
  notes: opt(1000)
});
const invoiceBody = z.object({
  clientId: z.string().min(1),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  taxRate: z.coerce.number().min(0).max(100),
  notes: opt(1000),
  items: z.array(z.object({
    description: z.string().trim().min(1).max(200),
    quantity: z.coerce.number().positive().max(1e7),
    rate: z.coerce.number().min(0).max(1e9)
  })).min(1).max(100)
});

const rid = (p: string) => `${p}_${crypto.randomUUID().replace(/-/g, '').slice(0, 10)}`;
const blank = (v?: string) => (v && v.length ? v : null);

type Vars = {sql: any; ws: string};

export function createApp() {
  const app = new Hono<{Bindings: Env; Variables: Vars}>();

  app.use('*', async (c, next) => {
    const allowed = (c.env.ALLOWED_ORIGINS ?? '*').split(',').map((s) => s.trim());
    return cors({
      origin: (o) => (allowed.includes('*') || allowed.includes(o) ? o : ''),
      allowHeaders: ['Content-Type', 'X-Workspace'],
      allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      maxAge: 86400
    })(c, next);
  });

  app.get('/api/health', async (c) => {
    const sql = neon(c.env.DATABASE_URL) as any;
    const r = await sql`SELECT 1 AS ok`;
    return c.json({ok: r[0].ok === 1, service: 'fatora-api'});
  });

  app.post('/api/migrate', async (c) => {
    // Idempotent schema setup; only allowed with the deploy-time secret.
    if (c.req.header('X-Admin') !== (c.env as any).ADMIN_KEY || !(c.env as any).ADMIN_KEY) return c.json({error: 'forbidden'}, 403);
    await migrate(neon(c.env.DATABASE_URL));
    return c.json({ok: true});
  });

  // Every other route is scoped to an anonymous demo workspace (UUID kept in the visitor's browser).
  app.use('/api/*', async (c, next) => {
    if (c.req.path === '/api/health' || c.req.path === '/api/migrate') return next();
    const parsed = uuid.safeParse(c.req.header('X-Workspace'));
    if (!parsed.success) return c.json({error: 'missing-workspace'}, 400);
    const sql = neon(c.env.DATABASE_URL) as any;
    await ensureWorkspace(sql, parsed.data);
    c.set('sql', sql);
    c.set('ws', parsed.data);
    return next();
  });

  app.get('/api/db', async (c) => c.json(await readDb(c.get('sql'), c.get('ws'))));

  app.post('/api/reset', async (c) => {
    const sql = c.get('sql'), ws = c.get('ws');
    await sql`DELETE FROM workspaces WHERE id = ${ws}`;
    await insertDb(sql, ws, seed());
    return c.json(await readDb(sql, ws));
  });

  app.post('/api/clients', async (c) => {
    const p = clientBody.safeParse(await c.req.json().catch(() => null));
    if (!p.success) return c.json({error: 'validation'}, 422);
    const sql = c.get('sql'), ws = c.get('ws'), v = p.data, id = rid('cl');
    await sql`INSERT INTO clients (id, workspace_id, name, company, email, phone, address, notes)
      VALUES (${id}, ${ws}, ${v.name}, ${blank(v.company)}, ${v.email}, ${blank(v.phone)}, ${blank(v.address)}, ${blank(v.notes)})`;
    return c.json({id}, 201);
  });

  app.put('/api/clients/:id', async (c) => {
    const p = clientBody.safeParse(await c.req.json().catch(() => null));
    if (!p.success) return c.json({error: 'validation'}, 422);
    const sql = c.get('sql'), ws = c.get('ws'), v = p.data;
    const r = await sql`UPDATE clients SET name=${v.name}, company=${blank(v.company)}, email=${v.email}, phone=${blank(v.phone)},
      address=${blank(v.address)}, notes=${blank(v.notes)} WHERE id=${c.req.param('id')} AND workspace_id=${ws} RETURNING id`;
    return r.length ? c.json({id: r[0].id}) : c.json({error: 'not-found'}, 404);
  });

  app.delete('/api/clients/:id', async (c) => {
    await c.get('sql')`DELETE FROM clients WHERE id=${c.req.param('id')} AND workspace_id=${c.get('ws')}`;
    return c.json({ok: true});
  });

  const itemQueries = (sql: any, invId: string, items: z.infer<typeof invoiceBody>['items']) =>
    items.map((it, n) => sql`INSERT INTO invoice_items (id, invoice_id, position, description, quantity, rate)
      VALUES (${rid('it')}, ${invId}, ${n}, ${it.description}, ${it.quantity}, ${it.rate})`);

  app.post('/api/invoices', async (c) => {
    const p = invoiceBody.safeParse(await c.req.json().catch(() => null));
    if (!p.success) return c.json({error: 'validation'}, 422);
    const sql = c.get('sql'), ws = c.get('ws'), v = p.data, id = rid('inv');
    const own = await sql`SELECT 1 FROM clients WHERE id=${v.clientId} AND workspace_id=${ws}`;
    if (!own.length) return c.json({error: 'no-client'}, 422);
    // Atomic number allocation: bump the counter and read the old value in one statement.
    const seqRow = await sql`UPDATE workspaces SET invoice_seq = invoice_seq + 1 WHERE id=${ws} RETURNING invoice_seq - 1 AS seq`;
    const number = `INV-${new Date().getFullYear()}-${String(seqRow[0].seq).padStart(4, '0')}`;
    await sql.transaction([
      sql`INSERT INTO invoices (id, workspace_id, number, client_id, status, issue_date, due_date, tax_rate, notes)
        VALUES (${id}, ${ws}, ${number}, ${v.clientId}, 'draft', ${v.issueDate}, ${v.dueDate}, ${v.taxRate}, ${blank(v.notes)})`,
      ...itemQueries(sql, id, v.items)
    ]);
    return c.json({id, number}, 201);
  });

  app.put('/api/invoices/:id', async (c) => {
    const p = invoiceBody.safeParse(await c.req.json().catch(() => null));
    if (!p.success) return c.json({error: 'validation'}, 422);
    const sql = c.get('sql'), ws = c.get('ws'), v = p.data, id = c.req.param('id');
    const own = await sql`SELECT 1 FROM invoices WHERE id=${id} AND workspace_id=${ws}`;
    if (!own.length) return c.json({error: 'not-found'}, 404);
    const cl = await sql`SELECT 1 FROM clients WHERE id=${v.clientId} AND workspace_id=${ws}`;
    if (!cl.length) return c.json({error: 'no-client'}, 422);
    await sql.transaction([
      sql`UPDATE invoices SET client_id=${v.clientId}, issue_date=${v.issueDate}, due_date=${v.dueDate}, tax_rate=${v.taxRate}, notes=${blank(v.notes)} WHERE id=${id}`,
      sql`DELETE FROM invoice_items WHERE invoice_id=${id}`,
      ...itemQueries(sql, id, v.items)
    ]);
    return c.json({id});
  });

  app.patch('/api/invoices/:id/status', async (c) => {
    const p = z.object({status: z.enum(['draft', 'sent', 'paid'])}).safeParse(await c.req.json().catch(() => null));
    if (!p.success) return c.json({error: 'validation'}, 422);
    const r = await c.get('sql')`UPDATE invoices SET status=${p.data.status},
      paid_at = CASE WHEN ${p.data.status} = 'paid' THEN current_date ELSE NULL END
      WHERE id=${c.req.param('id')} AND workspace_id=${c.get('ws')} RETURNING id`;
    return r.length ? c.json({id: r[0].id}) : c.json({error: 'not-found'}, 404);
  });

  app.delete('/api/invoices/:id', async (c) => {
    await c.get('sql')`DELETE FROM invoices WHERE id=${c.req.param('id')} AND workspace_id=${c.get('ws')}`;
    return c.json({ok: true});
  });

  app.onError((err, c) => {
    console.error(err);
    return c.json({error: 'server'}, 500);
  });

  return app;
}
