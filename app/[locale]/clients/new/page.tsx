import {useTranslations} from 'next-intl';
import {PageHeader} from '@/components/page-header';
import {ClientForm} from '@/components/client-form';

export const dynamic = 'force-dynamic';

export default function NewClientPage() {
  const t = useTranslations('clients');
  return (
    <>
      <PageHeader title={t('newTitle')} subtitle={t('newSubtitle')} />
      <ClientForm />
    </>
  );
}
