import { useState } from 'react';
import { FormField, OptionSelect } from '@/frontend/components/form';
import { Button } from '@/frontend/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/frontend/components/ui/dialog';
import { businessesService } from '@/frontend/features/businesses/services';
import { locationsService } from '@/frontend/features/locations/services';
import { inventoryService } from '../services';
import type { ItemResponseType } from '../types';

const OFF_SHELF = '__none__';

type Props = { item: ItemResponseType; onClose: () => void };

export const RelocateModal = ({ item, onClose }: Props) => {
  const { template } = businessesService.useBusiness();
  const { data: locations, isPending } = locationsService.useGetLocations();
  const relocate = inventoryService.useRelocateItem();
  const [target, setTarget] = useState('');
  const [error, setError] = useState('');
  // Warehouse bins hold one product; shelves in a café or van hold many.
  const options = (locations ?? []).filter((l) => l.code !== item.location && (!template.exclusiveLocations || !l.items.length));
  const current = locations?.find((l) => l.code === item.location);

  const submit = () => {
    if (!target) return setError(`Choose a ${template.labels.location.toLowerCase()}`);
    relocate.mutate({ sku: item.sku, input: { location: target === OFF_SHELF ? null : target } });
    onClose();
  };

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-105">
        <DialogHeader>
          <DialogTitle>{`Move ${item.name}`}</DialogTitle>
          <DialogDescription>{`Currently ${current ? `in ${current.name}` : 'not stored anywhere'}.`}</DialogDescription>
        </DialogHeader>
        <FormField id="relocate-to" label={`New ${template.labels.location.toLowerCase()}`} error={error} hint={!isPending && !options.length ? `Every ${template.labels.location.toLowerCase()} is taken` : undefined}>
          <OptionSelect
            id="relocate-to"
            data-autofocus
            value={target}
            disabled={isPending}
            options={[
              { value: '', label: isPending ? 'Loading…' : 'Choose…' },
              ...options.map((l) => ({ value: l.code, label: `${l.code} · ${l.name}${l.items.length ? ` (${l.items.length} items)` : ''}` })),
              ...(item.location ? [{ value: OFF_SHELF, label: 'Take it off the shelf' }] : []),
            ]}
            onChange={(v) => (setTarget(v), setError(''))}
          />
        </FormField>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={isPending} onClick={submit}>Confirm move</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
