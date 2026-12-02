'use client';

import {useMemo, useTransition} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useTranslations} from 'next-intl';
import {useRouter} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Textarea} from '@/components/ui/textarea';
import {Card, CardContent} from '@/components/ui/card';
import {clientSchema, type ClientFormValues} from '@/lib/schemas';
import {createClient, updateClient} from '@/lib/actions';

export function ClientForm({
  clientId,
  defaultValues
}: {
  clientId?: string;
  defaultValues?: Partial<ClientFormValues>;
}) {
  const t = useTranslations('clients');
  const tc = useTranslations('common');
  const tv = useTranslations('validation');
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const messages = useMemo(
    () => ({
      required: tv('required'),
      invalidEmail: tv('invalidEmail'),
      positiveNumber: tv('positiveNumber'),
      nonNegative: tv('nonNegative'),
      maxLength: tv('maxLength'),
      atLeastOneItem: tv('atLeastOneItem')
    }),
    [tv]
  );

  const {
    register,
    handleSubmit,
    formState: {errors}
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema(messages)),
    defaultValues: {
      name: '',
      company: '',
      email: '',
      phone: '',
      address: '',
      notes: '',
      ...defaultValues
    }
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = clientId
        ? await updateClient(clientId, values, messages)
        : await createClient(values, messages);
      if (result.ok) {
        router.push(`/clients/view?id=${result.id}`);
        router.refresh();
      }
    });
  });

  return (
    <Card className="max-w-2xl">
      <CardContent className="p-6">
        <form onSubmit={onSubmit} className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="name">{t('name')}</Label>
            <Input
              id="name"
              placeholder={t('namePlaceholder')}
              {...register('name')}
            />
            {errors.name ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="company">
              {t('company')}{' '}
              <span className="text-muted-foreground">({tc('optional')})</span>
            </Label>
            <Input
              id="company"
              placeholder={t('companyPlaceholder')}
              {...register('company')}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="email">{tc('email')}</Label>
            <Input
              id="email"
              type="email"
              dir="ltr"
              placeholder={t('emailPlaceholder')}
              {...register('email')}
            />
            {errors.email ? (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="phone">
              {tc('phone')}{' '}
              <span className="text-muted-foreground">({tc('optional')})</span>
            </Label>
            <Input
              id="phone"
              dir="ltr"
              placeholder={t('phonePlaceholder')}
              {...register('phone')}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="address">
              {tc('address')}{' '}
              <span className="text-muted-foreground">({tc('optional')})</span>
            </Label>
            <Input
              id="address"
              placeholder={t('addressPlaceholder')}
              {...register('address')}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">
              {t('notesLabel')}{' '}
              <span className="text-muted-foreground">({tc('optional')})</span>
            </Label>
            <Textarea
              id="notes"
              placeholder={t('notesPlaceholder')}
              {...register('notes')}
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              {tc('cancel')}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? tc('saving') : tc('save')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
