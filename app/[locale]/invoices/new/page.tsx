import {useTranslations} from 'next-intl';
import {Users} from 'lucide-react';
import {PageHeader} from '@/components/page-header';
import {InvoiceForm} from '@/components/invoice-form';
import {EmptyState} from '@/components/empty-state';
import {Card} from '@/components/ui/card';
import {getClients} from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function NewInvoicePage({
  searchParams
}: {
  searchParams: Promise<{client?: string}>;
}) {
  const {client: presetClientId} = await searchParams;
  const clients = getClients();

  return (
    <NewInvoice clients={clients} presetClientId={presetClientId} />
  );
}

function NewInvoice({
  clients,
  presetClientId
}: {
  clients: ReturnType<typeof getClients>;
  presetClientId?: string;
}) {
  const t = useTranslations('invoices');

  if (clients.length === 0) {
    return (
      <>
        <PageHeader title={t('newTitle')} subtitle={t('newSubtitle')} />
        <Card className="max-w-2xl">
          <EmptyState
            icon={Users}
            title={t('noClientsCta')}
            hint={t('noClientsYet')}
            ctaLabel={t('noClientsCta')}
            ctaHref="/clients/new"
          />
        </Card>
      </>
    );
  }

  const validPreset = clients.some((c) => c.id === presetClientId)
    ? presetClientId
    : undefined;

  return (
    <>
      <PageHeader title={t('newTitle')} subtitle={t('newSubtitle')} />
      <InvoiceForm
        clients={clients}
        defaultValues={
          validPreset
            ? {
                clientId: validPreset,
                issueDate: new Date().toISOString().slice(0, 10),
                dueDate: new Date(Date.now() + 14 * 86400000)
                  .toISOString()
                  .slice(0, 10),
                taxRate: 14,
                notes: '',
                items: [{description: '', quantity: 1, rate: 0}]
              }
            : undefined
        }
      />
    </>
  );
}
