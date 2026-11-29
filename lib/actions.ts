'use server';

import {revalidatePath} from 'next/cache';
import {clientSchema, invoiceSchema} from './schemas';
import type {ValidationMessages} from './schemas';
import {readDb, writeDb, getInvoice} from './store';
import {uid} from './utils';
import type {Client, Invoice, StoredInvoiceStatus} from './types';

export type ActionResult =
  | {ok: true; id: string}
  | {ok: false; error: string};

function refresh() {
  revalidatePath('/', 'layout');
}

export async function createClient(
  values: unknown,
  messages: ValidationMessages
): Promise<ActionResult> {
  const parsed = clientSchema(messages).safeParse(values);
  if (!parsed.success) return {ok: false, error: 'validation'};

  const db = readDb();
  const client: Client = {
    id: uid('cl'),
    ...parsed.data,
    createdAt: new Date().toISOString().slice(0, 10)
  };
  db.clients.push(client);
  writeDb(db);
  refresh();
  return {ok: true, id: client.id};
}

export async function updateClient(
  id: string,
  values: unknown,
  messages: ValidationMessages
): Promise<ActionResult> {
  const parsed = clientSchema(messages).safeParse(values);
  if (!parsed.success) return {ok: false, error: 'validation'};

  const db = readDb();
  const index = db.clients.findIndex((c) => c.id === id);
  if (index === -1) return {ok: false, error: 'not-found'};
  db.clients[index] = {...db.clients[index], ...parsed.data};
  writeDb(db);
  refresh();
  return {ok: true, id};
}

export async function deleteClient(id: string): Promise<ActionResult> {
  const db = readDb();
  db.clients = db.clients.filter((c) => c.id !== id);
  db.invoices = db.invoices.filter((i) => i.clientId !== id);
  writeDb(db);
  refresh();
  return {ok: true, id};
}

export async function createInvoice(
  values: unknown,
  messages: ValidationMessages
): Promise<ActionResult> {
  const parsed = invoiceSchema(messages).safeParse(values);
  if (!parsed.success) return {ok: false, error: 'validation'};

  const db = readDb();
  if (!db.clients.some((c) => c.id === parsed.data.clientId)) {
    return {ok: false, error: 'no-client'};
  }
  const year = new Date().getFullYear();
  const invoice: Invoice = {
    id: uid('inv'),
    number: `INV-${year}-${String(db.invoiceSeq).padStart(4, '0')}`,
    status: 'draft',
    items: parsed.data.items.map((item) => ({id: uid('it'), ...item})),
    clientId: parsed.data.clientId,
    issueDate: parsed.data.issueDate,
    dueDate: parsed.data.dueDate,
    taxRate: parsed.data.taxRate,
    notes: parsed.data.notes,
    createdAt: new Date().toISOString().slice(0, 10)
  };
  db.invoiceSeq += 1;
  db.invoices.push(invoice);
  writeDb(db);
  refresh();
  return {ok: true, id: invoice.id};
}

export async function updateInvoice(
  id: string,
  values: unknown,
  messages: ValidationMessages
): Promise<ActionResult> {
  const parsed = invoiceSchema(messages).safeParse(values);
  if (!parsed.success) return {ok: false, error: 'validation'};

  const db = readDb();
  const index = db.invoices.findIndex((i) => i.id === id);
  if (index === -1) return {ok: false, error: 'not-found'};
  const existing = db.invoices[index];
  db.invoices[index] = {
    ...existing,
    clientId: parsed.data.clientId,
    issueDate: parsed.data.issueDate,
    dueDate: parsed.data.dueDate,
    taxRate: parsed.data.taxRate,
    notes: parsed.data.notes,
    items: parsed.data.items.map((item, n) => ({
      id: existing.items[n]?.id ?? uid('it'),
      ...item
    }))
  };
  writeDb(db);
  refresh();
  return {ok: true, id};
}

export async function setInvoiceStatus(
  id: string,
  status: StoredInvoiceStatus
): Promise<ActionResult> {
  const db = readDb();
  const index = db.invoices.findIndex((i) => i.id === id);
  if (index === -1) return {ok: false, error: 'not-found'};
  db.invoices[index].status = status;
  if (status === 'paid') {
    db.invoices[index].paidAt = new Date().toISOString().slice(0, 10);
  } else {
    delete db.invoices[index].paidAt;
  }
  writeDb(db);
  refresh();
  return {ok: true, id};
}

export async function deleteInvoice(id: string): Promise<ActionResult> {
  const db = readDb();
  db.invoices = db.invoices.filter((i) => i.id !== id);
  writeDb(db);
  refresh();
  return {ok: true, id};
}

export async function getInvoiceForExport(id: string) {
  const invoice = getInvoice(id);
  if (!invoice) return null;
  const client = readDb().clients.find((c) => c.id === invoice.clientId);
  return {invoice, client: client ?? null};
}
