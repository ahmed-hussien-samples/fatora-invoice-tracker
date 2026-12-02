'use client';

import {useMemo, useTransition} from 'react';
import {Controller, useFieldArray, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useLocale, useTranslations} from 'next-intl';
import {Plus, Trash2} from 'lucide-react';
import {useRouter} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Textarea} from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Separator} from '@/components/ui/separator';
import {invoiceSchema, type InvoiceFormInput, type InvoiceFormValues} from '@/lib/schemas';
import {createInvoice, updateInvoice} from '@/lib/actions';
import {formatCurrency} from '@/lib/utils';
import type {Client} from '@/lib/types';

export function InvoiceForm({
  invoiceId,
  clients,
  defaultValues
}: {
  invoiceId?: string;
  clients: Client[];
  defaultValues?: InvoiceFormValues;
}) {
  const t = useTranslations('invoices');
  const tc = useTranslations('common');
  const tv = useTranslations('validation');
  const locale = useLocale();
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

  const today = new Date().toISOString().slice(0, 10);
  const inTwoWeeks = new Date(Date.now() + 14 * 86400000)
    .toISOString()
    .slice(0, 10);

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: {errors}
  } = useForm<InvoiceFormInput, unknown, InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema(messages)),
    defaultValues: defaultValues ?? {
      clientId: '',
      issueDate: today,
      dueDate: inTwoWeeks,
      taxRate: 14,
      notes: '',
      items: [{description: '', quantity: 1, rate: 0}]
    }
  });

  const {fields, append, remove} = useFieldArray({control, name: 'items'});

  const watchedItems = watch('items');
  const watchedTax = watch('taxRate');
  const subtotal = (watchedItems ?? []).reduce(
    (sum, item) =>
      sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0),
    0
  );
  const tax = (subtotal * (Number(watchedTax) || 0)) / 100;

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = invoiceId
        ? await updateInvoice(invoiceId, values, messages)
        : await createInvoice(values, messages);
      if (result.ok) {
        router.push(`/invoices/view?id=${result.id}`);
        router.refresh();
      }
    });
  });

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start"
    >
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('newTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-2">
              <Label>{t('client')}</Label>
              <Controller
                control={control}
                name="clientId"
                render={({field}) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('selectClient')} />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                          {client.company ? `, ${client.company}` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.clientId ? (
                <p className="text-sm text-destructive">
                  {errors.clientId.message}
                </p>
              ) : null}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="issueDate">{t('issueDate')}</Label>
                <Input id="issueDate" type="date" {...register('issueDate')} />
                {errors.issueDate ? (
                  <p className="text-sm text-destructive">
                    {errors.issueDate.message}
                  </p>
                ) : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="dueDate">{t('dueDate')}</Label>
                <Input id="dueDate" type="date" {...register('dueDate')} />
                {errors.dueDate ? (
                  <p className="text-sm text-destructive">
                    {errors.dueDate.message}
                  </p>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('items')}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[1fr_88px_120px_40px] sm:items-end"
              >
                <div className="grid gap-2">
                  <Label htmlFor={`items.${index}.description`}>
                    {t('itemDescription')}
                  </Label>
                  <Input
                    id={`items.${index}.description`}
                    placeholder={t('itemDescriptionPlaceholder')}
                    {...register(`items.${index}.description`)}
                  />
                  {errors.items?.[index]?.description ? (
                    <p className="text-sm text-destructive">
                      {errors.items[index]?.description?.message}
                    </p>
                  ) : null}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor={`items.${index}.quantity`}>{t('qty')}</Label>
                  <Input
                    id={`items.${index}.quantity`}
                    type="number"
                    min="0"
                    step="any"
                    dir="ltr"
                    {...register(`items.${index}.quantity`)}
                  />
                  {errors.items?.[index]?.quantity ? (
                    <p className="text-sm text-destructive">
                      {errors.items[index]?.quantity?.message}
                    </p>
                  ) : null}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor={`items.${index}.rate`}>{t('rate')}</Label>
                  <Input
                    id={`items.${index}.rate`}
                    type="number"
                    min="0"
                    step="any"
                    dir="ltr"
                    {...register(`items.${index}.rate`)}
                  />
                  {errors.items?.[index]?.rate ? (
                    <p className="text-sm text-destructive">
                      {errors.items[index]?.rate?.message}
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => remove(index)}
                  disabled={fields.length === 1}
                  aria-label={tc('delete')}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {errors.items?.root ? (
              <p className="text-sm text-destructive">
                {errors.items.root.message}
              </p>
            ) : null}
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({description: '', quantity: 1, rate: 0})}
              >
                <Plus /> {t('addItem')}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="grid gap-5 p-6 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="taxRate">{t('taxRate')}</Label>
              <Input
                id="taxRate"
                type="number"
                min="0"
                max="100"
                step="any"
                dir="ltr"
                {...register('taxRate')}
              />
              {errors.taxRate ? (
                <p className="text-sm text-destructive">
                  {errors.taxRate.message}
                </p>
              ) : null}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">
                {t('notesLabel')}{' '}
                <span className="text-muted-foreground">
                  ({tc('optional')})
                </span>
              </Label>
              <Textarea
                id="notes"
                placeholder={t('notesPlaceholder')}
                {...register('notes')}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="lg:sticky lg:top-20">
        <CardHeader>
          <CardTitle>{t('summary')}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{tc('subtotal')}</span>
            <span className="tabular-nums">{formatCurrency(subtotal, locale)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {tc('tax')} ({Number(watchedTax) || 0}%)
            </span>
            <span className="tabular-nums">{formatCurrency(tax, locale)}</span>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="font-medium">{tc('total')}</span>
            <span className="text-lg font-semibold tabular-nums">
              {formatCurrency(subtotal + tax, locale)}
            </span>
          </div>
          <div className="mt-3 grid gap-2">
            <Button type="submit" disabled={pending}>
              {pending ? tc('saving') : tc('save')}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              {tc('cancel')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
