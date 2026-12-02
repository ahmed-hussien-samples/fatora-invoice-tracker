'use client';

import {notFound, useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {PageHeader} from '@/components/page-header';
import {InvoiceForm} from '@/components/invoice-form';
import {getClients, getInvoice} from '@/lib/store';


export default function EditInvoicePage() {
  const id = useSearchParams().get('id') ?? '';
  const invoice = getInvoice(id);
  if (!invoice) notFound();

  return <EditInvoice invoiceId={id} invoice={invoice} />;
}

function EditInvoice({
  invoiceId,
  invoice
}: {
  invoiceId: string;
  invoice: NonNullable<ReturnType<typeof getInvoice>>;
}) {
  const t = useTranslations('invoices');
  return (
    <>
      <PageHeader
        title={t('editTitle')}
        subtitle={invoice.number}
      />
      <InvoiceForm
        invoiceId={invoiceId}
        clients={getClients()}
        defaultValues={{
          clientId: invoice.clientId,
          issueDate: invoice.issueDate,
          dueDate: invoice.dueDate,
          taxRate: invoice.taxRate,
          notes: invoice.notes ?? '',
          items: invoice.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            rate: item.rate
          }))
        }}
      />
    </>
  );
}
