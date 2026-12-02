import {api} from './api';
import type {Client, Database, Invoice} from './types';

// Client-side cache of this visitor's workspace. The source of truth is the API (Neon Postgres).
let cache: Database | null = null;

export async function loadDb(): Promise<void> {
  cache = await api<Database>('/api/db');
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('fatora-db'));
}

export async function resetDb(): Promise<void> {
  cache = await api<Database>('/api/reset', {method: 'POST'});
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('fatora-db'));
}

export function isLoaded() {
  return cache !== null;
}

export function readDb(): Database {
  if (!cache) throw new Error('db-not-loaded');
  return cache;
}

export const getClients = (): Client[] => readDb().clients;
export const getClient = (id: string) => readDb().clients.find((c) => c.id === id);
export const getInvoices = (): Invoice[] => readDb().invoices;
export const getInvoice = (id: string) => readDb().invoices.find((i) => i.id === id);
export const getInvoicesForClient = (clientId: string) =>
  readDb().invoices.filter((i) => i.clientId === clientId);
