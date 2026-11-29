import {notFound} from 'next/navigation';
import {useLocale, useTranslations} from 'next-intl';
import {ReceiptText} from 'lucide-react';
import {Card, CardContent} from '@/components/ui/card';
import {Separator} from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {PageHeader} from '@/components/page-header';
import {InvoiceStatusBadge} from '@/components/invoice-status-badge';
import {InvoiceDetailActions} from '@/components/invoice-detail-actions';
import {getClient, getInvoice} from '@/lib/store';
import {formatCurrency, formatDate, invoiceStatus, invoiceTotals} from '@/lib/utils';
import type {Client, Invoice} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function InvoiceDetailPage({
  params
}: {
  params: Promise<{id: string}>;
}) {
  const {id} = await params;
  const invoice = getInvoice(id);
  if (!invoice) notFound();
  const client = getClient(invoice.clientId) ?? null;

  return <InvoiceDetail invoice={invoice} client={client} />;
}

function InvoiceDetail({
  invoice,
  client
}: {
  invoice: Invoice;
  client: Client | null;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const status = invoiceStatus(invoice);
  const totals = invoiceTotals(invoice);

  return (
    <>
      <PageHeader
        title={invoice.number}
        subtitle={t('invoices.issued', {
          date: formatDate(invoice.issueDate, locale)
        })}
        actions={<InvoiceDetailActions invoice={invoice} client={client} />}
      />

      <Card className="mx-auto max-w-3xl overflow-hidden">
        <CardContent className="p-6 sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ReceiptText className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="font-semibold">{t('brand.name')}</p>
                <p className="text-xs text-muted-foreground">
                  {t('brand.tagline')}
                </p>
              </div>
            </div>
            <div className="text-end">
              <p className="text-2xl font-semibold tracking-tight">
                {invoice.number}
              </p>
              <div className="mt-1">
                <InvoiceStatusBadge status={status} />
              </div>
            </div>
          </div>

          <Separator className="my-8" />

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('invoices.from')}
              </p>
              <p className="mt-2 font-medium">{t('invoices.fromName')}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('invoices.billTo')}
              </p>
              <p className="mt-2 font-medium">{client?.name}</p>
              {client?.company ? (
                <p className="text-sm text-muted-foreground">
                  {client.company}
                </p>
              ) : null}
              {client?.email ? (
                <p className="text-sm text-muted-foreground" dir="ltr">
                  {client.email}
                </p>
              ) : null}
              {client?.address ? (
                <p className="text-sm text-muted-foreground">{client.address}</p>
              ) : null}
            </div>
          </div>

          <div className="mt-6 grid gap-4 rounded-lg bg-muted/50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('invoices.issueDate')}
              </p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(invoice.issueDate, locale)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('invoices.dueDate')}
              </p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(invoice.dueDate, locale)}
              </p>
            </div>
            {invoice.paidAt ? (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('status.paid')}
                </p>
                <p className="mt-1 text-sm font-medium">
                  {formatDate(invoice.paidAt, locale)}
                </p>
              </div>
            ) : null}
          </div>

          <div className="mt-8">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('invoices.itemDescription')}</TableHead>
                  <TableHead className="text-end">{t('invoices.qty')}</TableHead>
                  <TableHead className="text-end">{t('invoices.rate')}</TableHead>
                  <TableHead className="text-end">
                    {t('invoices.amount')}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {item.description}
                    </TableCell>
                    <TableCell className="text-end tabular-nums">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-end tabular-nums">
                      {formatCurrency(item.rate, locale)}
                    </TableCell>
                    <TableCell className="text-end tabular-nums">
                      {formatCurrency(item.quantity * item.rate, locale)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-6 flex justify-end">
            <div className="w-full max-w-xs space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {t('common.subtotal')}
                </span>
                <span className="tabular-nums">
                  {formatCurrency(totals.subtotal, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {t('common.tax')} ({invoice.taxRate}%)
                </span>
                <span className="tabular-nums">
                  {formatCurrency(totals.tax, locale)}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="font-medium">{t('common.total')}</span>
                <span className="text-xl font-semibold tabular-nums text-primary">
                  {formatCurrency(totals.total, locale)}
                </span>
              </div>
            </div>
          </div>

          {invoice.notes ? (
            <div className="mt-8 rounded-lg bg-muted/50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('common.notes')}
              </p>
              <p className="mt-1 text-sm">{invoice.notes}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </>
  );
}
