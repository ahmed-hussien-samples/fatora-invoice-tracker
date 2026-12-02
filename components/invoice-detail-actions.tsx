'use client';

import {useTransition} from 'react';
import {useTranslations} from 'next-intl';
import {jsPDF} from 'jspdf';
import {Check, CheckCircle2, Download, Pencil, Trash2} from 'lucide-react';
import {Link, useRouter} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {ConfirmDeleteDialog} from '@/components/confirm-delete-dialog';
import {deleteInvoice, setInvoiceStatus} from '@/lib/actions';
import type {Client, Invoice} from '@/lib/types';

function buildPdf(invoice: Invoice, client: Client | null) {
  // Note: jsPDF core fonts are Latin-only, so the exported PDF uses English.
  const doc = new jsPDF({unit: 'pt', format: 'a4'});
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const right = pageWidth - margin;
  let y = 64;

  const money = (n: number) =>
    `$${n.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

  // Brand
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 118, 110);
  doc.text('FATORA', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text('Invoice & client tracker (sample project)', margin, y + 14);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(30, 30, 30);
  doc.text('INVOICE', right, y, {align: 'right'});
  doc.setFontSize(11);
  doc.setTextColor(90, 90, 90);
  doc.text(invoice.number, right, y + 18, {align: 'right'});
  doc.text(invoice.status.toUpperCase(), right, y + 32, {align: 'right'});

  y += 64;
  doc.setDrawColor(220, 220, 220);
  doc.line(margin, y, right, y);

  // From / Bill to
  y += 28;
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text('FROM', margin, y);
  doc.text('BILL TO', pageWidth / 2, y);
  doc.setFontSize(11);
  doc.setTextColor(30, 30, 30);
  doc.setFont('helvetica', 'bold');
  doc.text('Ahmed Hussein', margin, y + 16);
  doc.text(client?.name ?? 'Client', pageWidth / 2, y + 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text('Freelance Web Developer', margin, y + 30);
  if (client?.company) doc.text(client.company, pageWidth / 2, y + 30);
  if (client?.email) doc.text(client.email, pageWidth / 2, y + 44);
  if (client?.address) {
    doc.text(
      doc.splitTextToSize(client.address, pageWidth / 2 - margin - 12),
      pageWidth / 2,
      y + 58
    );
  }

  // Dates
  y += 88;
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text('ISSUED', margin, y);
  doc.text('DUE', pageWidth / 2, y);
  doc.setFontSize(11);
  doc.setTextColor(30, 30, 30);
  doc.text(invoice.issueDate, margin, y + 15);
  doc.text(invoice.dueDate, pageWidth / 2, y + 15);
  if (invoice.paidAt) {
    doc.text('PAID', (margin + pageWidth / 2) / 2 + pageWidth / 4, y);
    doc.text(invoice.paidAt, (margin + pageWidth / 2) / 2 + pageWidth / 4, y + 15);
  }

  // Items header
  y += 44;
  const colQty = right - 220;
  const colRate = right - 140;
  const colAmount = right;
  doc.setFillColor(245, 245, 245);
  doc.rect(margin, y - 14, right - margin, 24, 'F');
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('DESCRIPTION', margin + 8, y + 2);
  doc.text('QTY', colQty, y + 2, {align: 'right'});
  doc.text('RATE', colRate, y + 2, {align: 'right'});
  doc.text('AMOUNT', colAmount - 8, y + 2, {align: 'right'});

  y += 26;
  doc.setFontSize(10);
  const subtotal = invoice.items.reduce((s, i) => s + i.quantity * i.rate, 0);
  for (const item of invoice.items) {
    const lines = doc.splitTextToSize(
      item.description,
      colQty - margin - 40
    ) as string[];
    doc.setTextColor(30, 30, 30);
    doc.text(lines, margin + 8, y);
    doc.setTextColor(80, 80, 80);
    doc.text(String(item.quantity), colQty, y, {align: 'right'});
    doc.text(money(item.rate), colRate, y, {align: 'right'});
    doc.setTextColor(30, 30, 30);
    doc.text(money(item.quantity * item.rate), colAmount - 8, y, {align: 'right'});
    y += Math.max(lines.length * 13, 18);
    doc.setDrawColor(235, 235, 235);
    doc.line(margin, y - 6, right, y - 6);
    y += 6;
  }

  // Totals
  y += 16;
  const tax = (subtotal * invoice.taxRate) / 100;
  doc.setFontSize(10);
  doc.setTextColor(90, 90, 90);
  doc.text('Subtotal', right - 160, y);
  doc.text(money(subtotal), right - 8, y, {align: 'right'});
  y += 16;
  doc.text(`Tax (${invoice.taxRate}%)`, right - 160, y);
  doc.text(money(tax), right - 8, y, {align: 'right'});
  y += 6;
  doc.setDrawColor(200, 200, 200);
  doc.line(right - 160, y, right, y);
  y += 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 118, 110);
  doc.text('Total', right - 160, y);
  doc.text(money(subtotal + tax), right - 8, y, {align: 'right'});

  // Notes + footer
  if (invoice.notes) {
    y += 40;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text('NOTES', margin, y);
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text(doc.splitTextToSize(invoice.notes, right - margin), margin, y + 14);
  }
  doc.setFontSize(8);
  doc.setTextColor(160, 160, 160);
  doc.text(
    'Generated by Fatora, a sample invoice tracker project. Demo data only.',
    margin,
    doc.internal.pageSize.getHeight() - 32
  );

  doc.save(`${invoice.number}.pdf`);
}

export function InvoiceDetailActions({
  invoice,
  client
}: {
  invoice: Invoice;
  client: Client | null;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const setStatus = (status: 'sent' | 'paid') =>
    startTransition(async () => {
      await setInvoiceStatus(invoice.id, status);
      router.refresh();
    });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={`/invoices/edit?id=${invoice.id}`}>
          <Pencil /> {t('common.edit')}
        </Link>
      </Button>
      {invoice.status === 'draft' ? (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => setStatus('sent')}
        >
          <Check /> {t('invoices.markSent')}
        </Button>
      ) : null}
      {invoice.status !== 'paid' ? (
        <Button
          variant="default"
          size="sm"
          disabled={pending}
          onClick={() => setStatus('paid')}
        >
          <CheckCircle2 /> {t('invoices.markPaid')}
        </Button>
      ) : null}
      <Button variant="outline" size="sm" onClick={() => buildPdf(invoice, client)}>
        <Download /> {t('invoices.exportPdf')}
      </Button>
      <ConfirmDeleteDialog
        itemLabel={t('invoices.deleteItem')}
        onConfirm={async () => {
          const result = await deleteInvoice(invoice.id);
          if (result.ok) {
            router.push('/invoices');
            router.refresh();
          }
          return result;
        }}
        trigger={
          <Button variant="ghost" size="sm" className="text-destructive">
            <Trash2 /> {t('common.delete')}
          </Button>
        }
      />
    </div>
  );
}
