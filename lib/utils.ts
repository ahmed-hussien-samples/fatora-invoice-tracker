import {clsx, type ClassValue} from 'clsx';
import {twMerge} from 'tailwind-merge';
import type {Invoice, InvoiceStatus, InvoiceTotals} from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function invoiceTotals(
  invoice: Pick<Invoice, 'items' | 'taxRate'>
): InvoiceTotals {
  const subtotal = invoice.items.reduce(
    (sum, item) => sum + item.quantity * item.rate,
    0
  );
  const tax = (subtotal * invoice.taxRate) / 100;
  return {subtotal, tax, total: subtotal + tax};
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function invoiceStatus(
  invoice: Invoice,
  now: Date = new Date()
): InvoiceStatus {
  if (invoice.status !== 'sent') return invoice.status;
  const due = new Date(invoice.dueDate + 'T00:00:00');
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return due.getTime() < today.getTime() ? 'overdue' : 'sent';
}

export function formatCurrency(
  amount: number,
  locale: string,
  currency = 'USD'
) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2
  }).format(amount);
}

export function formatDate(iso: string, locale: string) {
  const date = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
}

export function formatMonthLabel(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
    month: 'short'
  }).format(date);
}

export function daysBetween(a: Date, b: Date) {
  return Math.round((b.getTime() - a.getTime()) / MS_PER_DAY);
}

export function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
