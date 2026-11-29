'use client';

import {useState, useTransition} from 'react';
import {useTranslations} from 'next-intl';
import {useRouter} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';

export function ConfirmDeleteDialog({
  itemLabel,
  warning,
  onConfirm,
  trigger
}: {
  itemLabel: string;
  warning?: string;
  onConfirm: () => Promise<{ok: boolean}>;
  trigger: React.ReactNode;
}) {
  const t = useTranslations('common');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('confirmDeleteTitle', {item: itemLabel})}</DialogTitle>
          <DialogDescription>
            {t('confirmDeleteBody', {item: itemLabel})}
            {warning ? ` ${warning}` : ''}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('cancel')}
          </Button>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await onConfirm();
                if (result.ok) {
                  setOpen(false);
                  router.refresh();
                }
              })
            }
          >
            {pending ? t('saving') : t('deleteConfirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
