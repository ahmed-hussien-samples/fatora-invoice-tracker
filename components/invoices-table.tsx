import {useLocale, useTranslations} from 'next-intl';
import {FileText} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Card} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {InvoiceStatusBadge} from '@/components/invoice-status-badge';
import {InvoiceRowActions} from '@/components/invoice-row-actions';
import {EmptyState} from '@/components/empty-state';
import {formatCurrency, formatDate, invoiceStatus, invoiceTotals} from '@/lib/utils';
import type {Client, Invoice} from '@/lib/types';

export function InvoicesTable({
  invoices,
  clientsById
}: {
  invoices: Invoice[];
  clientsById: Map<string, Client>;
}) {
  const t = useTranslations();
  const locale = useLocale();

  if (invoices.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={FileText}
          title={t('invoices.empty')}
          hint={t('invoices.emptyHint')}
          ctaLabel={t('invoices.new')}
          ctaHref="/invoices/new"
        />
      </Card>
    );
  }

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('invoices.number')}</TableHead>
            <TableHead>{t('invoices.client')}</TableHead>
            <TableHead className="hidden sm:table-cell">{t('common.status')}</TableHead>
            <TableHead className="hidden md:table-cell">
              {t('invoices.issueDate')}
            </TableHead>
            <TableHead className="hidden md:table-cell">
              {t('invoices.dueDate')}
            </TableHead>
            <TableHead className="text-end">{t('common.total')}</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => {
            const client = clientsById.get(invoice.clientId);
            const status = invoiceStatus(invoice);
            const totals = invoiceTotals(invoice);
            return (
              <TableRow key={invoice.id}>
                <TableCell>
                  <Link
                    href={`/invoices/view?id=${invoice.id}`}
                    className="whitespace-nowrap font-medium text-primary hover:underline"
                  >
                    {invoice.number}
                  </Link>
                  <div className="mt-1 sm:hidden">
                    <InvoiceStatusBadge status={status} />
                  </div>
                </TableCell>
                <TableCell>
                  {client ? (
                    <Link
                      href={`/clients/view?id=${client.id}`}
                      className="hover:underline"
                    >
                      <span className="block font-medium">{client.name}</span>
                      {client.company ? (
                        <span className="block text-xs text-muted-foreground">
                          {client.company}
                        </span>
                      ) : null}
                    </Link>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <InvoiceStatusBadge status={status} />
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {formatDate(invoice.issueDate, locale)}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {formatDate(invoice.dueDate, locale)}
                </TableCell>
                <TableCell className="whitespace-nowrap text-end font-medium tabular-nums">
                  {formatCurrency(totals.total, locale)}
                </TableCell>
                <TableCell>
                  <InvoiceRowActions
                    invoiceId={invoice.id}
                    status={invoice.status}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
