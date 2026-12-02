import {clientSchema, invoiceSchema} from './schemas';
import type {ValidationMessages} from './schemas';
import {api, ApiError} from './api';
import {getClient, getInvoice, loadDb} from './store';
import type {StoredInvoiceStatus} from './types';

export type ActionResult = {ok: true; id: string} | {ok: false; error: string};

async function run(fn: () => Promise<{id?: string}>, id = ''): Promise<ActionResult> {
  try {
    const r = await fn();
    await loadDb();
    return {ok: true, id: r.id ?? id};
  } catch (e) {
    return {ok: false, error: e instanceof ApiError ? e.code : 'server'};
  }
}

export async function createClient(values: unknown, messages: ValidationMessages): Promise<ActionResult> {
  const parsed = clientSchema(messages).safeParse(values);
  if (!parsed.success) return {ok: false, error: 'validation'};
  return run(() => api('/api/clients', {method: 'POST', body: parsed.data}));
}

export async function updateClient(id: string, values: unknown, messages: ValidationMessages): Promise<ActionResult> {
  const parsed = clientSchema(messages).safeParse(values);
  if (!parsed.success) return {ok: false, error: 'validation'};
  return run(() => api(`/api/clients/${id}`, {method: 'PUT', body: parsed.data}), id);
}

export const deleteClient = (id: string) => run(() => api(`/api/clients/${id}`, {method: 'DELETE'}), id);

export async function createInvoice(values: unknown, messages: ValidationMessages): Promise<ActionResult> {
  const parsed = invoiceSchema(messages).safeParse(values);
  if (!parsed.success) return {ok: false, error: 'validation'};
  return run(() => api('/api/invoices', {method: 'POST', body: parsed.data}));
}

export async function updateInvoice(id: string, values: unknown, messages: ValidationMessages): Promise<ActionResult> {
  const parsed = invoiceSchema(messages).safeParse(values);
  if (!parsed.success) return {ok: false, error: 'validation'};
  return run(() => api(`/api/invoices/${id}`, {method: 'PUT', body: parsed.data}), id);
}

export const setInvoiceStatus = (id: string, status: StoredInvoiceStatus) =>
  run(() => api(`/api/invoices/${id}/status`, {method: 'PATCH', body: {status}}), id);

export const deleteInvoice = (id: string) => run(() => api(`/api/invoices/${id}`, {method: 'DELETE'}), id);

export async function getInvoiceForExport(id: string) {
  const invoice = getInvoice(id);
  if (!invoice) return null;
  return {invoice, client: getClient(invoice.clientId) ?? null};
}
