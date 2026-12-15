import { useState } from 'react';
import { Button } from '@/frontend/components/ui/button';
import { FormatQty } from '@/frontend/utils/format';
import { inventoryService } from '../services';
import type { ComponentInput, ItemDetailResponseType } from '../types';
import { RecipeEditor } from './RecipeEditor';

export const RecipeSection = ({ item, canEdit, onOpen }: { item: ItemDetailResponseType; canEdit: boolean; onOpen: (sku: string) => void }) => {
  const [draft, setDraft] = useState<ComponentInput[] | null>(null);
  const save = inventoryService.useSetItemComponents();

  if (draft) {
    return (
      <>
        <RecipeEditor value={draft} onChange={setDraft} />
        <div className="form-actions">
          <Button variant="outline" size="sm" onClick={() => setDraft(null)}>Cancel</Button>
          <Button size="sm" loading={save.isPending} disabled={!draft.length} onClick={() => save.mutate({ sku: item.sku, components: draft }, { onSuccess: () => setDraft(null) })}>
            Save recipe
          </Button>
        </div>
      </>
    );
  }
  return (
    <>
      {item.components.length ? (
        <ul className="open-work">
          {item.components.map((c) => (
            <li key={c.sku}>
              <Button variant="link" size="inline" onClick={() => onOpen(c.sku)}>{c.name}</Button> × {FormatQty(c.qty, c.unit)}
              <span className="muted small"> · {FormatQty(c.available, c.unit)} available</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small">No components yet. It can’t be made until it has some.</p>
      )}
      {canEdit && (
        <Button variant="outline" size="sm" icon="edit" onClick={() => setDraft(item.components.map((c) => ({ sku: c.sku, qty: c.qty })))}>
          Edit recipe
        </Button>
      )}
    </>
  );
};
