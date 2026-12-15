import { useState } from 'react';
import { FormField, OptionSelect } from '@/frontend/components/form';
import { Alert, AlertDescription } from '@/frontend/components/ui/alert';
import { Button } from '@/frontend/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/frontend/components/ui/dialog';
import { Input } from '@/frontend/components/ui/input';
import { Textarea } from '@/frontend/components/ui/textarea';
import { businessesService } from '@/frontend/features/businesses/services';
import { customersService } from '@/frontend/features/customers/services';
import { teamService } from '@/frontend/features/team/services';
import { FieldErrors, ToNumber } from '@/frontend/lib/form';
import { ordersService } from '../services';
import { NewOrderSchema, type OrderResponseType } from '../types';
import { OrderLinesEditor, type LineDraftType } from './OrderLinesEditor';

type Props = { onClose: () => void; onSaved: (number: string) => void; order?: OrderResponseType };

export const NewOrderModal = ({ onClose, onSaved, order }: Props) => {
  const { template } = businessesService.useBusiness();
  const { labels } = template;
  const { data: customers = [] } = customersService.useGetCustomers();
  const { data: members = [] } = teamService.useGetMembers();
  const create = ordersService.useCreateOrder();
  const setLines = ordersService.useSetOrderLines();
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [notes, setNotes] = useState('');
  const [lines, setLinesDraft] = useState<LineDraftType[]>(order?.lines.map((l) => ({ sku: l.sku, qty: String(l.qty) })) ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const parsed = NewOrderSchema.safeParse({
      customerId: customerId || null,
      customerName: order ? order.customerName : customerName,
      dueAt: dueAt ? new Date(dueAt).toISOString() : null,
      assigneeId: assigneeId || null,
      notes,
      lines: lines.map((l) => ({ sku: l.sku, qty: ToNumber(l.qty) })),
    });
    if (!parsed.success) return setErrors(FieldErrors(parsed.error));
    setErrors({});
    const onError = (err: { message: string }) => setErrors({ form: err.message });
    if (order) setLines.mutate({ number: order.number, lines: parsed.data.lines }, { onSuccess: () => onSaved(order.number), onError });
    else create.mutate(parsed.data, { onSuccess: (o) => onSaved(o.number), onError });
  };

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{order ? `Lines on ${order.number}` : `New ${labels.order.toLowerCase()}`}</DialogTitle>
        </DialogHeader>
        <form className="form" onSubmit={(e) => (e.preventDefault(), submit())} noValidate>
          {errors.form && <Alert variant="destructive"><AlertDescription>{errors.form}</AlertDescription></Alert>}
          {!order && (
            <div className="form-grid">
              <FormField id="order-customer" label={labels.customer}>
                <OptionSelect id="order-customer" value={customerId} options={[{ value: '', label: 'Someone new / walk-in' }, ...customers.map((c) => ({ value: c.id, label: c.name }))]} onChange={setCustomerId} />
              </FormField>
              {!customerId && (
                <FormField id="order-name" label="Name or label" error={errors.customerName} hint="e.g. Table 4, Walk-in, Smith kitchen">
                  <Input id="order-name" value={customerName} maxLength={80} onChange={(e) => setCustomerName(e.target.value)} aria-invalid={Boolean(errors.customerName)} />
                </FormField>
              )}
              <FormField id="order-due" label="Due (optional)">
                <Input id="order-due" type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
              </FormField>
              <FormField id="order-assignee" label="Assigned to">
                <OptionSelect id="order-assignee" value={assigneeId} options={[{ value: '', label: 'Nobody yet' }, ...members.map((m) => ({ value: m.accountId, label: m.name }))]} onChange={setAssigneeId} />
              </FormField>
            </div>
          )}
          <OrderLinesEditor lines={lines} onChange={setLinesDraft} error={errors.lines} />
          {!order && (
            <FormField id="order-notes" label="Notes (optional)">
              <Textarea id="order-notes" rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </FormField>
          )}
          <Button type="submit" className="hidden" tabIndex={-1} aria-hidden />
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button loading={create.isPending || setLines.isPending} onClick={submit}>{order ? 'Save lines' : `Create ${labels.order.toLowerCase()}`}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
