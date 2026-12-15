import { useState, type FormEvent } from 'react';
import { FormField, OptionSelect } from '@/frontend/components/form';
import { Alert, AlertDescription } from '@/frontend/components/ui/alert';
import { Button } from '@/frontend/components/ui/button';
import { Card } from '@/frontend/components/ui/card';
import { Input } from '@/frontend/components/ui/input';
import { businessesService } from '@/frontend/features/businesses/services';
import { locationsService } from '@/frontend/features/locations/services';

export const LocationsCard = () => {
  const { template } = businessesService.useBusiness();
  const { data: locations = [] } = locationsService.useGetLocations();
  const create = locationsService.useCreateLocation();
  const [zone, setZone] = useState(template.zones[0]?.code ?? '');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const place = template.labels.location.toLowerCase();

  const zones = template.zones.map((z) => ({ ...z, count: locations.filter((l) => l.zone === z.code).length }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[A-Z0-9][A-Z0-9-]{0,23}$/.test(code)) return setError('Use letters, numbers and dashes for the code, e.g. FRIDGE-4');
    if (!name.trim()) return setError('Give it a name people recognise');
    setError('');
    create.mutate({ zone, code, name: name.trim() }, { onSuccess: () => (setCode(''), setName('')) });
  };

  return (
    <Card className="p-4 grid gap-5">
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 xl:grid-cols-4" aria-label="Zones">
        {zones.map((z) => (
          <Card asChild key={z.code} className="block rounded-xl border-line bg-canvas px-3 py-2.5 shadow-none">
            <li>
              <p className="m-0 truncate text-[13px] font-semibold text-ink" title={z.name}>
                {z.name}
              </p>
              <p className="m-0 mt-0.5 text-xs text-muted-foreground tabular-nums">
                {z.count} {z.count === 1 ? place : `${place}s`}
              </p>
            </li>
          </Card>
        ))}
      </ul>
      <form className="grid gap-3 border-t border-line pt-4" onSubmit={submit} noValidate>
        <p className="m-0 text-sm font-semibold text-ink">Add a {place}</p>
        {error && (
          <Alert variant="destructive"><AlertDescription>
            {error}
          </AlertDescription></Alert>
        )}
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1.4fr)]">
          <FormField id="loc-zone" label="Zone">
            <OptionSelect id="loc-zone" value={zone} options={template.zones.map((z) => ({ value: z.code, label: z.name }))} onChange={setZone} />
          </FormField>
          <FormField id="loc-code" label="Code">
            <Input id="loc-code" className="h-8 rounded-lg font-mono shadow-none" maxLength={24} value={code} placeholder={`${zone}-9`} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          </FormField>
          <FormField id="loc-name" label="Name">
            <Input id="loc-name" className="h-8 rounded-lg shadow-none" maxLength={80} value={name} placeholder="e.g. Top shelf by the door" onChange={(e) => setName(e.target.value)} />
          </FormField>
        </div>
        <div>
          <Button variant="outline" type="submit" icon="plus" loading={create.isPending}>
            Add {place}
          </Button>
        </div>
      </form>
    </Card>
  );
};
