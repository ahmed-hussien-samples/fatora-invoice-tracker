'use client';

import {notFound, useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {PageHeader} from '@/components/page-header';
import {ClientForm} from '@/components/client-form';
import {getClient} from '@/lib/store';


export default function EditClientPage() {
  const id = useSearchParams().get('id') ?? '';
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
