'use client';

import {useTransition} from 'react';
import {useTranslations} from 'next-intl';
import {MoreHorizontal, Pencil, Trash2, Eye} from 'lucide-react';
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
import {deleteClient} from '@/lib/actions';

export function ClientRowActions({
  clientId,
  onDeleted
}: {
  clientId: string;
  onDeleted?: 'detail';
}) {
  const t = useTranslations();
  const router = useRouter();
  const [, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('common.actions')}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/clients/view?id=${clientId}`}>
            <Eye /> {t('common.view')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/clients/edit?id=${clientId}`}>
            <Pencil /> {t('common.edit')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <ConfirmDeleteDialog
          itemLabel={t('clients.deleteItem')}
          warning={t('clients.deleteWarning')}
          onConfirm={async () => {
            const result = await deleteClient(clientId);
            if (result.ok) {
              startTransition(() => {
                if (onDeleted === 'detail') router.push('/clients');
                else router.refresh();
              });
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
