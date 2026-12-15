import { describedBy, FormField } from '@/frontend/components/form';
import { Icon } from '@/frontend/components/icon';
import { Card } from '@/frontend/components/ui/card';
import { Input } from '@/frontend/components/ui/input';
import { BUSINESS_CURRENCY, BUSINESS_CURRENCY_NAME, BUSINESS_CURRENCY_SYMBOL } from '@/frontend/features/businesses/types';

export type DraftInventoryType = { key: string; typeName: string; name: string };

type Props = {
  inventories: DraftInventoryType[];
  errors: Record<string, string>;
  onName: (key: string, name: string) => void;
};

export const NamesStep = ({ inventories, errors, onName }: Props) => (
  <div className="grid gap-5">
    <div className="grid gap-3">
      {inventories.map((inv, i) => {
        const id = `inv-name-${inv.key}`;
        const error = errors[`inventories.${i}.name`];
        return (
          <FormField key={inv.key} id={id} label={`Inventory ${i + 1} · ${inv.typeName}`} error={error}>
            <Input
              id={id}
              autoFocus={i === 0}
              autoComplete="organization"
              className="h-12 rounded-xl text-[15px]"
              placeholder="e.g. Harbor Street Supply"
              value={inv.name}
              maxLength={80}
              onChange={(e) => onName(inv.key, e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={describedBy(id, error)}
            />
          </FormField>
        );
      })}
    </div>
    <Card className="flex-row items-center gap-3 rounded-xl border-line bg-canvas px-4 py-3 shadow-none" role="group" aria-label="Currency">
      <span className="grid size-9 flex-none place-items-center rounded-lg bg-primary-50 text-base font-bold text-primary-700" aria-hidden>
        {BUSINESS_CURRENCY_SYMBOL}
      </span>
      <div className="min-w-0 flex-1">
        <p className="m-0 text-sm font-semibold text-ink">
          Currency: {BUSINESS_CURRENCY} · {BUSINESS_CURRENCY_NAME}
        </p>
        <p className="m-0 text-xs text-muted-foreground">Every inventory counts in rupees for now. More currencies are coming.</p>
      </div>
      <Icon name="check" size={16} className="flex-none text-primary-700" />
    </Card>
  </div>
);
