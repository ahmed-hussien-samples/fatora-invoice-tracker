import {useLocale, useTranslations} from 'next-intl';
import {
  AlertTriangle,
  Banknote,
  Clock3,
  FileText,
  Plus,
  Users,
  Wallet
} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {PageHeader} from '@/components/page-header';
import {StatCard} from '@/components/stat-card';
import {RevenueChart} from '@/components/revenue-chart';
import {InvoicesTable} from '@/components/invoices-table';
import {InvoiceStatusBadge} from '@/components/invoice-status-badge';
import {EmptyState} from '@/components/empty-state';
import {getClients, getInvoices} from '@/lib/store';
import {
  formatCurrency,
  formatDate,
  formatMonthLabel,
  invoiceStatus,
  invoiceTotals
} from '@/lib/utils';
import type {Client} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const t = useTranslations();
  const locale = useLocale();

  const clients = getClients();
  const invoices = getInvoices();
  const clientsById = new Map<string, Client>(clients.map((c) => [c.id, c]));

  const withStatus = invoices.map((invoice) => ({
    invoice,
    status: invoiceStatus(invoice),
    total: invoiceTotals(invoice).total
  }));

  const open = withStatus.filter((x) => x.status === 'sent' || x.status === 'overdue');
  const overdue = withStatus.filter((x) => x.status === 'overdue');

  const now = new Date();
  const paidThisMonth = withStatus.filter((x) => {
    if (!x.invoice.paidAt) return false;
    const paid = new Date(x.invoice.paidAt + 'T00:00:00');
    return (
      paid.getFullYear() === now.getFullYear() &&
      paid.getMonth() === now.getMonth()
    );
  });

  // Revenue from paid invoices, bucketed by paid month, last 6 months.
  const months: {label: string; value: number}[] = [];
  for (let offset = 5; offset >= 0; offset--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const value = withStatus
      .filter((x) => {
        if (!x.invoice.paidAt) return false;
        const paid = new Date(x.invoice.paidAt + 'T00:00:00');
        return (
          paid.getFullYear() === monthDate.getFullYear() &&
          paid.getMonth() === monthDate.getMonth()
        );
      })
      .reduce((sum, x) => sum + x.total, 0);
    months.push({label: formatMonthLabel(monthDate, locale), value});
  }

  const compact = (value: number) =>
    new Intl.NumberFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(value);

  const recent = [...invoices]
    .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
    .slice(0, 5);

  const unpaid = [...open].sort((a, b) =>
    a.invoice.dueDate.localeCompare(b.invoice.dueDate)
  );

  return (
    <>
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/clients/new">
                <Plus /> {t('clients.new')}
              </Link>
            </Button>
            <Button asChild>
              <Link href="/invoices/new">
                <Plus /> {t('dashboard.newInvoice')}
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t('dashboard.outstanding')}
          value={formatCurrency(
            open.reduce((sum, x) => sum + x.total, 0),
            locale
          )}
          hint={t('dashboard.outstandingHint', {count: open.length})}
          icon={Clock3}
        />
        <StatCard
          title={t('dashboard.overdue')}
          value={formatCurrency(
            overdue.reduce((sum, x) => sum + x.total, 0),
            locale
          )}
          hint={t('dashboard.overdueHint')}
          icon={AlertTriangle}
          tone="danger"
        />
        <StatCard
          title={t('dashboard.paidThisMonth')}
          value={formatCurrency(
            paidThisMonth.reduce((sum, x) => sum + x.total, 0),
            locale
          )}
          hint={t('dashboard.paidHint', {count: paidThisMonth.length})}
          icon={Banknote}
          tone="success"
        />
        <StatCard
          title={t('dashboard.activeClients')}
          value={String(clients.length)}
          hint={t('dashboard.clientsHint', {count: clients.length})}
          icon={Users}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('dashboard.revenueTitle')}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {t('dashboard.revenueSubtitle')}
            </p>
          </CardHeader>
          <CardContent>
            <RevenueChart data={months} formatValue={compact} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.outstanding')}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-1">
            {unpaid.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t('common.noResults')}
              </p>
            ) : (
              unpaid.map((x) => {
                const client = clientsById.get(x.invoice.clientId);
                return (
                  <Link
                    key={x.invoice.id}
                    href={`/invoices/${x.invoice.id}`}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Wallet className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {client?.name ?? x.invoice.number}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {x.invoice.number} ·{' '}
                        {t('invoices.due', {
                          date: formatDate(x.invoice.dueDate, locale)
                        })}
                      </span>
                    </span>
                    <span className="text-end">
                      <span className="block text-sm font-medium tabular-nums">
                        {formatCurrency(x.total, locale)}
                      </span>
                      <InvoiceStatusBadge status={x.status} />
                    </span>
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {t('dashboard.recentInvoices')}
          </h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/invoices">{t('dashboard.viewAll')}</Link>
          </Button>
        </div>
        {recent.length === 0 ? (
          <Card>
            <EmptyState
              icon={FileText}
              title={t('dashboard.noInvoicesYet')}
              hint={t('dashboard.createFirst')}
              ctaLabel={t('dashboard.newInvoice')}
              ctaHref="/invoices/new"
            />
          </Card>
        ) : (
          <InvoicesTable invoices={recent} clientsById={clientsById} />
        )}
      </div>
    </>
  );
}
