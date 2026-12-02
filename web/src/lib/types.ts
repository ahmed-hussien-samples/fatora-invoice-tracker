export type Client = {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  address?: string;
  notes?: string;
  createdAt: string; // ISO date
};

export type InvoiceItem = {
  id: string;
  description: string;
  quantity: number;
  rate: number;
};

export type StoredInvoiceStatus = 'draft' | 'sent' | 'paid';
export type InvoiceStatus = StoredInvoiceStatus | 'overdue';

export type Invoice = {
  id: string;
  number: string;
  clientId: string;
  status: StoredInvoiceStatus;
  issueDate: string; // ISO date
  dueDate: string; // ISO date
  paidAt?: string; // ISO date, set when marked paid
  items: InvoiceItem[];
  taxRate: number; // percent, 0-100
  notes?: string;
  createdAt: string;
};

export type Database = {
  clients: Client[];
  invoices: Invoice[];
  invoiceSeq: number;
};

export type InvoiceTotals = {
  subtotal: number;
  tax: number;
  total: number;
};
