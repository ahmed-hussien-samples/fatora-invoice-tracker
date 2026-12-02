import {useLocale, useTranslations} from 'next-intl';
import {Users} from 'lucide-react';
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
import {ClientRowActions} from '@/components/client-row-actions';
import {EmptyState} from '@/components/empty-state';
import {formatCurrency, invoiceStatus, invoiceTotals} from '@/lib/utils';
import type {Client, Invoice} from '@/lib/types';

export function ClientsTable({
  clients,
  invoices
}: {
  clients: Client[];
  invoices: Invoice[];
}) {
  const t = useTranslations();
  const locale = useLocale();

  if (clients.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Users}
          title={t('clients.empty')}
          hint={t('clients.emptyHint')}
          ctaLabel={t('clients.new')}
          ctaHref="/clients/new"
        />
      </Card>
    );
  }

  const statsFor = (clientId: string) => {
    const owned = invoices.filter((i) => i.clientId === clientId);
    const billed = owned.reduce((sum, i) => sum + invoiceTotals(i).total, 0);
    const outstanding = owned
      .filter((i) => ['sent', 'overdue'].includes(invoiceStatus(i)))
      .reduce((sum, i) => sum + invoiceTotals(i).total, 0);
    return {count: owned.length, billed, outstanding};
  };

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('clients.name')}</TableHead>
            <TableHead className="hidden md:table-cell">
              {t('common.email')}
            </TableHead>
            <TableHead className="hidden sm:table-cell">
              {t('invoices.title')}
            </TableHead>
            <TableHead className="hidden sm:table-cell text-end">
              {t('clients.billedTotal')}
            </TableHead>
            <TableHead className="text-end">
              {t('clients.outstandingTotal')}
            </TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => {
            const stats = statsFor(client.id);
            return (
              <TableRow key={client.id}>
                <TableCell>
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
                </TableCell>
                <TableCell className="hidden md:table-cell text-muted-foreground">
                  {client.email}
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  {t('clients.invoicesCount', {count: stats.count})}
                </TableCell>
                <TableCell className="hidden sm:table-cell text-end tabular-nums">
                  {formatCurrency(stats.billed, locale)}
                </TableCell>
                <TableCell className="text-end font-medium tabular-nums">
                  {formatCurrency(stats.outstanding, locale)}
                </TableCell>
                <TableCell>
                  <ClientRowActions clientId={client.id} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
