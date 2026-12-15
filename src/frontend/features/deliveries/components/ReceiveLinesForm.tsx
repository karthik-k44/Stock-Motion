import { useState } from 'react';
import { ConfirmManager } from '@/frontend/components/modal';
import { Button } from '@/frontend/components/ui/button';
import { FieldError } from '@/frontend/components/ui/field';
import { Input } from '@/frontend/components/ui/input';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { FormatNumber } from '@/frontend/utils/format';
import { deliveriesService } from '../services';
import { ReceiveDeliverySchema, type DeliveryResponseType } from '../types';

export const ReceiveLinesForm = ({ delivery }: { delivery: DeliveryResponseType }) => {
  const [counts, setCounts] = useState<Record<string, string>>(() => Object.fromEntries(delivery.lines.map((l) => [l.sku, String(l.expected)])));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const receive = deliveriesService.useReceiveDelivery();

  const submit = async () => {
    const input = { lines: delivery.lines.map((l) => ({ sku: l.sku, received: counts[l.sku] === '' ? Number.NaN : Number(counts[l.sku]) })) };
    const parsed = ReceiveDeliverySchema.safeParse(input);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        const line = delivery.lines[Number(i.path[1])];
        if (line) errs[line.sku] ??= i.message;
      });
      return setErrors(errs);
    }
    setErrors({});
    const total = parsed.data.lines.reduce((s, l) => s + l.received, 0);
    const diffs = parsed.data.lines.filter((l) => l.received !== delivery.lines.find((x) => x.sku === l.sku)?.expected).length;
    const ok = await ConfirmManager.Ask({
      title: `Receive ${delivery.number}?`,
      message: `${FormatNumber(total)} units will be added to stock${diffs ? ` (${diffs} line${diffs > 1 ? 's' : ''} differ from expected)` : ''}.`,
      confirmLabel: 'Receive',
    });
    if (ok) receive.mutate({ number: delivery.number, input: parsed.data });
  };

  return (
    <form className="form" onSubmit={(e) => (e.preventDefault(), void submit())} noValidate>
      <Table density="compact">
        <TableCaption className="sr-only">Expected and counted quantities</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Item</TableHead>
            <TableHead scope="col">Goes to</TableHead>
            <TableHead scope="col" className="num">Expected</TableHead>
            <TableHead scope="col" className="num">Counted</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {delivery.lines.map((l) => (
            <TableRow key={l.sku}>
              <TableHead scope="row">
                <span className="cell-strong">{l.name}</span>
                <span className="cell-sub mono">{l.sku}</span>
              </TableHead>
              <TableCell className="mono">{l.location ?? 'Not set'}</TableCell>
              <TableCell className="num">{FormatNumber(l.expected)} {l.unit}</TableCell>
              <TableCell className="num">
                <Input
                  className="w-24 text-right"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  aria-label={`Counted ${l.name} (${l.unit})`}
                  aria-invalid={Boolean(errors[l.sku])}
                  aria-describedby={errors[l.sku] ? `err-${l.sku}` : undefined}
                  value={counts[l.sku]}
                  onChange={(e) => setCounts((c) => ({ ...c, [l.sku]: e.target.value }))}
                />
                {errors[l.sku] && <FieldError id={`err-${l.sku}`}>{errors[l.sku]}</FieldError>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="form-actions">
        <Button type="submit" icon="check" loading={receive.isPending}>Receive into stock</Button>
      </div>
    </form>
  );
};
