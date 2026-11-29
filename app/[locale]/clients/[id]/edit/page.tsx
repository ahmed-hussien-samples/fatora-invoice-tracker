import {notFound} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {PageHeader} from '@/components/page-header';
import {ClientForm} from '@/components/client-form';
import {getClient} from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function EditClientPage({
  params
}: {
  params: Promise<{id: string}>;
}) {
  const {id} = await params;
  const client = getClient(id);
  if (!client) notFound();

  return <EditClient clientId={id} defaultValues={client} />;
}

function EditClient({
  clientId,
  defaultValues
}: {
  clientId: string;
  defaultValues: Parameters<typeof ClientForm>[0]['defaultValues'];
}) {
  const t = useTranslations('clients');
  return (
    <>
      <PageHeader title={t('editTitle')} />
      <ClientForm clientId={clientId} defaultValues={defaultValues} />
    </>
  );
}
