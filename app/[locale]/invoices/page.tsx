import {useTranslations} from 'next-intl';
import {useMemo} from 'react';
import {Plus} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {PageHeader} from '@/components/page-header';
import {InvoicesTable} from '@/components/invoices-table';
import {Tabs, TabsList, TabsTrigger, TabsContent} from '@/components/ui/tabs';
import {getClients, getInvoices} from '@/lib/store';
import {invoiceStatus} from '@/lib/utils';
import type {Client, InvoiceStatus} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default function InvoicesPage() {
  const t = useTranslations();
  const clients = getClients();
  const invoices = getInvoices();
  const clientsById = useMemo(
    () => new Map<string, Client>(clients.map((c) => [c.id, c])),
    [clients]
  );

  const sorted = [...invoices].sort((a, b) =>
    b.issueDate.localeCompare(a.issueDate)
  );

  const byStatus = (status: InvoiceStatus | 'all') =>
    status === 'all'
      ? sorted
      : sorted.filter((i) => invoiceStatus(i) === status);

  const tabs: (InvoiceStatus | 'all')[] = [
    'all',
    'draft',
    'sent',
    'overdue',
    'paid'
  ];

  return (
    <>
      <PageHeader
        title={t('invoices.title')}
        subtitle={t('invoices.subtitle')}
        actions={
          <Button asChild>
            <Link href="/invoices/new">
              <Plus /> {t('invoices.new')}
            </Link>
          </Button>
        }
      />
      <Tabs defaultValue="all">
        <div className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0"><TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab} value={tab}>
              {tab === 'all' ? t('common.all') : t(`status.${tab}`)} (
              {byStatus(tab).length})
            </TabsTrigger>
          ))}
        </TabsList></div>
        {tabs.map((tab) => (
          <TabsContent key={tab} value={tab}>
            <InvoicesTable
              invoices={byStatus(tab)}
              clientsById={clientsById}
            />
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}
