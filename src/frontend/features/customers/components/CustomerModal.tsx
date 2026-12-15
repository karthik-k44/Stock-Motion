import { useState } from 'react';
import { FormField } from '@/frontend/components/form';
import { Alert, AlertDescription } from '@/frontend/components/ui/alert';
import { Button } from '@/frontend/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/frontend/components/ui/dialog';
import { Input } from '@/frontend/components/ui/input';
import { Textarea } from '@/frontend/components/ui/textarea';
import { businessesService } from '@/frontend/features/businesses/services';
import { FieldErrors } from '@/frontend/lib/form';
import { customersService } from '../services';
import { CustomerSchema, type CustomerInput, type CustomerResponseType } from '../types';

type Props = { customer?: CustomerResponseType; onClose: () => void; onSaved?: (id: string) => void };

const FIELDS: { key: keyof CustomerInput; label: string; type?: string; area?: boolean }[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email (optional)', type: 'email' },
  { key: 'phone', label: 'Phone (optional)', type: 'tel' },
  { key: 'address', label: 'Address (optional)' },
  { key: 'notes', label: 'Notes (optional)', area: true },
];

export const CustomerModal = ({ customer, onClose, onSaved }: Props) => {
  const { labels } = businessesService.useBusiness().template;
  const [values, setValues] = useState<CustomerInput>({
    name: customer?.name ?? '', email: customer?.email ?? '', phone: customer?.phone ?? '', address: customer?.address ?? '', notes: customer?.notes ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const create = customersService.useCreateCustomer();
  const update = customersService.useUpdateCustomer();

  const submit = () => {
    const parsed = CustomerSchema.safeParse(values);
    if (!parsed.success) return setErrors(FieldErrors(parsed.error));
    setErrors({});
    const onError = (err: { message: string; fieldErrors: () => Record<string, string> }) => setErrors({ form: err.message, ...err.fieldErrors() });
    if (customer) update.mutate({ id: customer.id, input: parsed.data }, { onSuccess: () => (onSaved?.(customer.id), onClose()), onError });
    else create.mutate(parsed.data, { onSuccess: (c) => (onSaved?.(c.id), onClose()), onError });
  };

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{customer ? `Edit ${customer.name}` : `Add a ${labels.customer.toLowerCase()}`}</DialogTitle>
        </DialogHeader>
        <form className="form" onSubmit={(e) => (e.preventDefault(), submit())} noValidate>
          {errors.form && <Alert variant="destructive"><AlertDescription>{errors.form}</AlertDescription></Alert>}
          {FIELDS.map((f) => (
            <FormField key={f.key} id={`cust-${f.key}`} label={f.label} error={errors[f.key]}>
              {f.area ? (
                <Textarea id={`cust-${f.key}`} rows={2} maxLength={500} value={values[f.key]} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
              ) : (
                <Input id={`cust-${f.key}`} type={f.type ?? 'text'} value={values[f.key]} aria-invalid={Boolean(errors[f.key])} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
              )}
            </FormField>
          ))}
          <Button type="submit" className="hidden" tabIndex={-1} aria-hidden />
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button loading={create.isPending || update.isPending} onClick={submit}>{customer ? 'Save' : 'Add'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
