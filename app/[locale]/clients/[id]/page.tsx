import {notFound} from 'next/navigation';
import {useLocale, useTranslations} from 'next-intl';
import {Mail, MapPin, Pencil, Phone, StickyNote} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Separator} from '@/components/ui/separator';
import {PageHeader} from '@/components/page-header';
import {ClientRowActions} from '@/components/client-row-actions';
import {InvoicesTable} from '@/components/invoices-table';
import {getClient, getInvoicesForClient} from '@/lib/store';
import {
  formatCurrency,
  formatDate,
  invoiceStatus,
  invoiceTotals
} from '@/lib/utils';
import type {Client} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function ClientDetailPage({
  params
}: {
  params: Promise<{id: string}>;
}) {
  const {id} = await params;
  const client = getClient(id);
  if (!client) notFound();

  return <ClientDetail client={client} />;
}

function ClientDetail({client}: {client: Client}) {
  const t = useTranslations();
  const locale = useLocale();

  const invoices = getInvoicesForClient(client.id).sort((a, b) =>
    b.issueDate.localeCompare(a.issueDate)
  );
  const clientsById = new Map([[client.id, client]]);

  const billed = invoices.reduce((sum, i) => sum + invoiceTotals(i).total, 0);
  const outstanding = invoices
    .filter((i) => ['sent', 'overdue'].includes(invoiceStatus(i)))
    .reduce((sum, i) => sum + invoiceTotals(i).total, 0);

  return (
    <>
      <PageHeader
        title={client.name}
        subtitle={
          client.company
            ? `${client.company} · ${t('clients.clientSince', {date: formatDate(client.createdAt, locale)})}`
            : t('clients.clientSince', {date: formatDate(client.createdAt, locale)})
        }
        actions={
          <>
            <Button asChild variant="outline">
              <Link href={`/clients/${client.id}/edit`}>
                <Pencil /> {t('common.edit')}
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/invoices/new?client=${client.id}`}>
                {t('invoices.new')}
              </Link>
            </Button>
            <ClientRowActions clientId={client.id} onDeleted="detail" />
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>{t('clients.title')}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
              <a
                href={`mailto:${client.email}`}
                className="truncate text-primary hover:underline"
                dir="ltr"
              >
                {client.email}
              </a>
            </p>
            {client.phone ? (
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span dir="ltr">{client.phone}</span>
              </p>
            ) : null}
            {client.address ? (
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <span>{client.address}</span>
              </p>
            ) : null}
            {client.notes ? (
              <>
                <Separator />
                <p className="flex items-start gap-2 text-muted-foreground">
                  <StickyNote className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{client.notes}</span>
                </p>
              </>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('clients.billedTotal')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">
              {formatCurrency(billed, locale)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('clients.invoicesCount', {count: invoices.length})}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('clients.outstandingTotal')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">
              {formatCurrency(outstanding, locale)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-lg font-semibold">
          {t('clients.invoicesFor', {name: client.name})}
        </h2>
        <InvoicesTable invoices={invoices} clientsById={clientsById} />
      </div>
    </>
  );
}
