import { Lock } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { FormField } from '@/frontend/components/form';
import { Button } from '@/frontend/components/ui/button';
import { Card } from '@/frontend/components/ui/card';
import { Input } from '@/frontend/components/ui/input';
import { paths } from '@/frontend/config/paths';
import { businessesService } from '@/frontend/features/businesses/services';
import { BUSINESS_CURRENCY, BUSINESS_CURRENCY_NAME, BUSINESS_CURRENCY_SYMBOL } from '@/frontend/features/businesses/types';

const Fixed = ({ label, value, note, icon }: { label: string; value: ReactNode; note: string; icon: ReactNode }) => (
  <Card className="flex-row items-start gap-3 rounded-xl border-line bg-canvas px-4 py-3 shadow-none">
    <span className="grid size-9 flex-none place-items-center rounded-lg bg-surface text-[15px] font-bold text-ink-2 shadow-card" aria-hidden>
      {icon}
    </span>
    <div className="min-w-0 flex-1">
      <p className="m-0 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="m-0 mt-0.5 truncate text-sm font-semibold text-ink">{value}</p>
      <p className="m-0 mt-0.5 text-xs text-muted-foreground">{note}</p>
    </div>
    <Lock className="mt-1 size-3.5 flex-none text-muted-foreground" aria-label="Can't be changed" />
  </Card>
);

export const BusinessDetailsCard = () => {
  const business = businessesService.useBusiness();
  const save = businessesService.useUpdateBusiness();
  const [name, setName] = useState(business.name);
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Name your business');
    setError('');
    save.mutate({ name: name.trim() });
  };

  return (
    <Card className="p-4 grid gap-5">
      <form className="grid gap-3" onSubmit={submit} noValidate>
        <FormField id="set-name" label="Business name" error={error}>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id="set-name"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(error)}
              className="h-9 min-w-0 flex-1 basis-60 rounded-lg shadow-none"
            />
            <Button type="submit" loading={save.isPending} disabled={name.trim() === business.name || !name.trim()}>
              Save name
            </Button>
          </div>
        </FormField>
      </form>
      <div className="grid gap-3 md:grid-cols-2">
        <Fixed label="Kind of business" value={business.template.name} note="Fixed. Start another inventory for a different kind." icon={business.template.name.charAt(0)} />
        <Fixed
          label="Currency"
          value={`${BUSINESS_CURRENCY} · ${BUSINESS_CURRENCY_NAME}`}
          note="Every inventory uses rupees for now. More currencies are coming."
          icon={BUSINESS_CURRENCY_SYMBOL}
        />
      </div>
      <p className="m-0 text-[13px] text-muted-foreground">
        Work in more than one inventory?{' '}
        <Link to={paths.inventories} className="font-semibold text-primary-700 underline-offset-2 hover:underline">
          Switch, rename or add inventories
        </Link>
      </p>
    </Card>
  );
};
