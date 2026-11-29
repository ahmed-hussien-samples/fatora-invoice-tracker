import {useTranslations} from 'next-intl';
import {Badge} from '@/components/ui/badge';
import type {InvoiceStatus} from '@/lib/types';
import {cn} from '@/lib/utils';

const dotClasses: Record<InvoiceStatus, string> = {
  draft: 'bg-zinc-400',
  sent: 'bg-sky-500',
  paid: 'bg-emerald-500',
  overdue: 'bg-amber-500'
};

export function InvoiceStatusBadge({status}: {status: InvoiceStatus}) {
  const t = useTranslations('status');
  return (
    <Badge variant={status}>
      <span className={cn('h-1.5 w-1.5 rounded-full', dotClasses[status])} />
      {t(status)}
    </Badge>
  );
}
