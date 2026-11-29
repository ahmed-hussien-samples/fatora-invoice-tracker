import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import type {Client, Database, Invoice} from './types';

// On serverless hosts the project folder is read-only, so the demo data
// lives in the temp folder there (it resets when the instance restarts).
const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.VERCEL);
const DATA_DIR = process.env.DATA_DIR
  ? process.env.DATA_DIR
  : isServerless
    ? path.join('/tmp', 'invoice-tracker-data')
    : path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function isoDaysAhead(days: number): string {
  return isoDaysAgo(-days);
}

function seed(): Database {
  const clients: Client[] = [
    {
      id: 'cl_northwind',
      name: 'Sara Adel',
      company: 'Northwind Studio',
      email: 'sara@northwind.studio',
      phone: '+20 100 234 5678',
      address: '12 Talaat Harb St, Cairo, Egypt',
      notes: 'Retainer client. Prefers NET-14 invoicing.',
      createdAt: isoDaysAgo(210)
    },
    {
      id: 'cl_cedar',
      name: 'Omar Khalil',
      company: 'Cedar & Co.',
      email: 'omar@cedarandco.com',
      phone: '+971 50 882 1143',
      address: 'Business Bay, Dubai, UAE',
      createdAt: isoDaysAgo(180)
    },
    {
      id: 'cl_lumen',
      name: 'Maya Haddad',
      company: 'Lumen Health',
      email: 'maya@lumenhealth.io',
      address: 'Beirut Digital District, Lebanon',
      notes: 'Referral from Omar. Startup, budget-conscious.',
      createdAt: isoDaysAgo(150)
    },
    {
      id: 'cl_atlas',
      name: 'Youssef Nader',
      company: 'Atlas Logistics',
      email: 'youssef@atlaslog.co',
      phone: '+20 122 778 9041',
      address: 'Smart Village, Giza, Egypt',
      createdAt: isoDaysAgo(120)
    },
    {
      id: 'cl_riyada',
      name: 'Layla Mansour',
      company: 'Riyada Ventures',
      email: 'layla@riyada.vc',
      address: 'Riyadh, Saudi Arabia',
      notes: 'Intro calls on Sundays.',
      createdAt: isoDaysAgo(90)
    },
    {
      id: 'cl_bloom',
      name: 'Karim Aziz',
      company: 'Bloom Coffee Roasters',
      email: 'karim@bloomcoffee.eg',
      phone: '+20 111 450 8823',
      address: 'Zamalek, Cairo, Egypt',
      createdAt: isoDaysAgo(45)
    }
  ];

  const invoices: Invoice[] = [
    {
      id: 'inv_0001',
      number: 'INV-2026-0001',
      clientId: 'cl_northwind',
      status: 'paid',
      issueDate: isoDaysAgo(168),
      dueDate: isoDaysAgo(154),
      paidAt: isoDaysAgo(156),
      taxRate: 14,
      items: [
        {id: 'it_1', description: 'Marketing site redesign, milestone 1', quantity: 1, rate: 1800},
        {id: 'it_2', description: 'CMS setup and content migration', quantity: 1, rate: 600}
      ],
      notes: 'Bank transfer, NET-14.',
      createdAt: isoDaysAgo(168)
    },
    {
      id: 'inv_0002',
      number: 'INV-2026-0002',
      clientId: 'cl_cedar',
      status: 'paid',
      issueDate: isoDaysAgo(140),
      dueDate: isoDaysAgo(126),
      paidAt: isoDaysAgo(128),
      taxRate: 0,
      items: [
        {id: 'it_1', description: 'E-commerce storefront, UI implementation', quantity: 1, rate: 2400},
        {id: 'it_2', description: 'Payment gateway integration support', quantity: 6, rate: 90}
      ],
      createdAt: isoDaysAgo(140)
    },
    {
      id: 'inv_0003',
      number: 'INV-2026-0003',
      clientId: 'cl_lumen',
      status: 'paid',
      issueDate: isoDaysAgo(112),
      dueDate: isoDaysAgo(98),
      paidAt: isoDaysAgo(100),
      taxRate: 11,
      items: [
        {id: 'it_1', description: 'Patient portal prototype (React + TS)', quantity: 1, rate: 1500}
      ],
      createdAt: isoDaysAgo(112)
    },
    {
      id: 'inv_0004',
      number: 'INV-2026-0004',
      clientId: 'cl_northwind',
      status: 'paid',
      issueDate: isoDaysAgo(84),
      dueDate: isoDaysAgo(70),
      paidAt: isoDaysAgo(72),
      taxRate: 14,
      items: [
        {id: 'it_1', description: 'Monthly retainer, design & front-end', quantity: 1, rate: 1200}
      ],
      notes: 'Retainer, month 3.',
      createdAt: isoDaysAgo(84)
    },
    {
      id: 'inv_0005',
      number: 'INV-2026-0005',
      clientId: 'cl_atlas',
      status: 'paid',
      issueDate: isoDaysAgo(58),
      dueDate: isoDaysAgo(44),
      paidAt: isoDaysAgo(46),
      taxRate: 14,
      items: [
        {id: 'it_1', description: 'Driver dashboard, data tables & filters', quantity: 1, rate: 1750},
        {id: 'it_2', description: 'Map view performance fixes', quantity: 4, rate: 85}
      ],
      createdAt: isoDaysAgo(58)
    },
    {
      id: 'inv_0006',
      number: 'INV-2026-0006',
      clientId: 'cl_riyada',
      status: 'paid',
      issueDate: isoDaysAgo(34),
      dueDate: isoDaysAgo(20),
      paidAt: isoDaysAgo(22),
      taxRate: 0,
      items: [
        {id: 'it_1', description: 'Investor deck site (Next.js, bilingual)', quantity: 1, rate: 2100}
      ],
      createdAt: isoDaysAgo(34)
    },
    {
      id: 'inv_0007',
      number: 'INV-2026-0007',
      clientId: 'cl_northwind',
      status: 'paid',
      issueDate: isoDaysAgo(16),
      dueDate: isoDaysAgo(2),
      paidAt: isoDaysAgo(4),
      taxRate: 14,
      items: [
        {id: 'it_1', description: 'Monthly retainer, design & front-end', quantity: 1, rate: 1200}
      ],
      notes: 'Retainer, month 4.',
      createdAt: isoDaysAgo(16)
    },
    {
      id: 'inv_0008',
      number: 'INV-2026-0008',
      clientId: 'cl_cedar',
      status: 'sent',
      issueDate: isoDaysAgo(40),
      dueDate: isoDaysAgo(12),
      taxRate: 0,
      items: [
        {id: 'it_1', description: 'Checkout A/B test implementation', quantity: 1, rate: 950},
        {id: 'it_2', description: 'Analytics event tracking', quantity: 5, rate: 90}
      ],
      createdAt: isoDaysAgo(40)
    },
    {
      id: 'inv_0009',
      number: 'INV-2026-0009',
      clientId: 'cl_atlas',
      status: 'sent',
      issueDate: isoDaysAgo(28),
      dueDate: isoDaysAgo(1),
      taxRate: 14,
      items: [
        {id: 'it_1', description: 'Fleet reporting exports (CSV/PDF)', quantity: 1, rate: 1300}
      ],
      createdAt: isoDaysAgo(28)
    },
    {
      id: 'inv_0010',
      number: 'INV-2026-0010',
      clientId: 'cl_bloom',
      status: 'sent',
      issueDate: isoDaysAgo(10),
      dueDate: isoDaysAhead(4),
      taxRate: 14,
      items: [
        {id: 'it_1', description: 'Online store, product pages & cart', quantity: 1, rate: 1600},
        {id: 'it_2', description: 'Instagram feed embed', quantity: 1, rate: 250}
      ],
      createdAt: isoDaysAgo(10)
    },
    {
      id: 'inv_0011',
      number: 'INV-2026-0011',
      clientId: 'cl_lumen',
      status: 'sent',
      issueDate: isoDaysAgo(6),
      dueDate: isoDaysAhead(8),
      taxRate: 11,
      items: [
        {id: 'it_1', description: 'Appointment booking flow', quantity: 1, rate: 1400}
      ],
      notes: 'Second phase of the portal work.',
      createdAt: isoDaysAgo(6)
    },
    {
      id: 'inv_0012',
      number: 'INV-2026-0012',
      clientId: 'cl_riyada',
      status: 'draft',
      issueDate: isoDaysAgo(2),
      dueDate: isoDaysAhead(12),
      taxRate: 0,
      items: [
        {id: 'it_1', description: 'Portfolio CMS, discovery & estimate', quantity: 8, rate: 75}
      ],
      createdAt: isoDaysAgo(2)
    },
    {
      id: 'inv_0013',
      number: 'INV-2026-0013',
      clientId: 'cl_bloom',
      status: 'draft',
      issueDate: isoDaysAgo(1),
      dueDate: isoDaysAhead(13),
      taxRate: 14,
      items: [
        {id: 'it_1', description: 'Loyalty program landing page', quantity: 1, rate: 800}
      ],
      createdAt: isoDaysAgo(1)
    }
  ];

  return {clients, invoices, invoiceSeq: 14};
}

export function readDb(): Database {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
    const db = seed();
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
    return db;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8')) as Database;
}

export function writeDb(db: Database) {
  fs.mkdirSync(DATA_DIR, {recursive: true});
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

export function getClients(): Client[] {
  return readDb().clients;
}

export function getClient(id: string): Client | undefined {
  return readDb().clients.find((c) => c.id === id);
}

export function getInvoices(): Invoice[] {
  return readDb().invoices;
}

export function getInvoice(id: string): Invoice | undefined {
  return readDb().invoices.find((i) => i.id === id);
}

export function getInvoicesForClient(clientId: string): Invoice[] {
  return readDb().invoices.filter((i) => i.clientId === clientId);
}

export function nextInvoiceNumber(): {number: string; seq: number} {
  const db = readDb();
  const year = new Date().getFullYear();
  const seq = db.invoiceSeq;
  return {number: `INV-${year}-${String(seq).padStart(4, '0')}`, seq};
}
