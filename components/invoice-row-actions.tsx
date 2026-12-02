'use client';

import {useTransition} from 'react';
import {useTranslations} from 'next-intl';
import {Check, CheckCircle2, MoreHorizontal, Pencil, Trash2} from 'lucide-react';
import {Link, useRouter} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {ConfirmDeleteDialog} from '@/components/confirm-delete-dialog';
import {deleteInvoice, setInvoiceStatus} from '@/lib/actions';
import type {StoredInvoiceStatus} from '@/lib/types';

export function InvoiceRowActions({
  invoiceId,
  status,
  onDeleted
}: {
  invoiceId: string;
  status: StoredInvoiceStatus;
  onDeleted?: 'list' | 'detail';
}) {
  const t = useTranslations();
  const router = useRouter();
  const [, startTransition] = useTransition();

  const setStatus = (next: StoredInvoiceStatus) =>
    startTransition(async () => {
      await setInvoiceStatus(invoiceId, next);
      router.refresh();
    });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('common.actions')}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/invoices/view?id=${invoiceId}`}>
            <Check /> {t('common.view')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/invoices/edit?id=${invoiceId}`}>
            <Pencil /> {t('common.edit')}
          </Link>
        </DropdownMenuItem>
        {status === 'draft' ? (
          <DropdownMenuItem onClick={() => setStatus('sent')}>
            <Check /> {t('invoices.markSent')}
          </DropdownMenuItem>
        ) : null}
        {status !== 'paid' ? (
          <DropdownMenuItem onClick={() => setStatus('paid')}>
            <CheckCircle2 /> {t('invoices.markPaid')}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <ConfirmDeleteDialog
          itemLabel={t('invoices.deleteItem')}
          onConfirm={async () => {
            const result = await deleteInvoice(invoiceId);
            if (result.ok && onDeleted === 'detail') {
              router.push('/invoices');
            } else {
              router.refresh();
            }
            return result;
          }}
          trigger={
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={(e) => e.preventDefault()}
            >
              <Trash2 /> {t('common.delete')}
            </DropdownMenuItem>
          }
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
