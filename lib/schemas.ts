import {z} from 'zod';

export type ValidationMessages = {
  required: string;
  invalidEmail: string;
  positiveNumber: string;
  nonNegative: string;
  maxLength: string;
  atLeastOneItem: string;
};

export function clientSchema(m: ValidationMessages) {
  return z.object({
    name: z.string().trim().min(1, m.required).max(120, m.maxLength),
    company: z.string().trim().max(120, m.maxLength).optional().or(z.literal('')),
    email: z.string().trim().min(1, m.required).email(m.invalidEmail),
    phone: z.string().trim().max(40, m.maxLength).optional().or(z.literal('')),
    address: z.string().trim().max(200, m.maxLength).optional().or(z.literal('')),
    notes: z.string().trim().max(1000, m.maxLength).optional().or(z.literal(''))
  });
}

export function invoiceSchema(m: ValidationMessages) {
  return z.object({
    clientId: z.string().min(1, m.required),
    issueDate: z.string().min(1, m.required),
    dueDate: z.string().min(1, m.required),
    taxRate: z.coerce
      .number({error: m.nonNegative})
      .min(0, m.nonNegative)
      .max(100, m.maxLength),
    notes: z.string().trim().max(1000, m.maxLength).optional().or(z.literal('')),
    items: z
      .array(
        z.object({
          description: z.string().trim().min(1, m.required).max(200, m.maxLength),
          quantity: z.coerce
            .number({error: m.positiveNumber})
            .positive(m.positiveNumber),
          rate: z.coerce
            .number({error: m.nonNegative})
            .min(0, m.nonNegative)
        })
      )
      .min(1, m.atLeastOneItem)
  });
}

export type ClientFormValues = z.infer<ReturnType<typeof clientSchema>>;
export type InvoiceFormValues = z.infer<ReturnType<typeof invoiceSchema>>;
export type InvoiceFormInput = z.input<ReturnType<typeof invoiceSchema>>;
