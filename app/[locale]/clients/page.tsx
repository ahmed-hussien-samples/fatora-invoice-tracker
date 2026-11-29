import {useTranslations} from 'next-intl';
import {Plus} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {PageHeader} from '@/components/page-header';
import {ClientsTable} from '@/components/clients-table';
import {getClients, getInvoices} from '@/lib/store';

export const dynamic = 'force-dynamic';

export default function ClientsPage() {
  const t = useTranslations('clients');
  const clients = getClients();
  const invoices = getInvoices();

  return (
    <>
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        actions={
          <Button asChild>
            <Link href="/clients/new">
              <Plus /> {t('new')}
            </Link>
          </Button>
        }
      />
      <ClientsTable clients={clients} invoices={invoices} />
    </>
  );
}
