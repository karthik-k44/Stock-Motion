import { X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/frontend/components/button';
import { Input } from '@/frontend/components/ui/input';
import { categoriesService } from '@/frontend/features/inventory/services';
import { CategoryColor } from '@/frontend/utils/category';

export const CategoriesCard = () => {
  const { data: categories = [] } = categoriesService.useGetCategories();
  const create = categoriesService.useCreateCategory();
  const remove = categoriesService.useDeleteCategory();
  const [name, setName] = useState('');

  return (
    <div className="card grid gap-4">
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Categories">
        {categories.map((c) => {
          const removable = c.itemCount === 0 && !c.code.startsWith('pending');
          return (
            <li key={c.code} className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-surface pr-1.5 pl-3 text-[13px] font-medium text-ink">
              <span className="size-2.5 rounded-full" style={{ background: CategoryColor(categories, c.code) }} aria-hidden />
              {c.name}
              <span className="rounded-full bg-sunken px-1.5 text-[11px] font-semibold text-muted-foreground tabular-nums" title={`${c.itemCount} items`}>
                {c.itemCount}
              </span>
              {removable ? (
                <button
                  type="button"
                  className="grid size-5 place-items-center rounded-full border-0 bg-transparent text-muted-foreground hover:bg-danger-bg hover:text-danger"
                  aria-label={`Remove ${c.name}`}
                  onClick={() => remove.mutate(c.code)}
                >
                  <X className="size-3" />
                </button>
              ) : (
                <span className="w-1" aria-hidden />
              )}
            </li>
          );
        })}
      </ul>
      <form
        className="flex flex-wrap items-center gap-2 border-t border-line pt-4"
        onSubmit={(e) => (e.preventDefault(), name.trim() && create.mutate(name.trim(), { onSuccess: () => setName('') }))}
      >
        <Input
          aria-label="New category name"
          placeholder="New category, e.g. Seasonal"
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-9 min-w-0 flex-1 basis-52 rounded-lg shadow-none"
        />
        <Button type="submit" icon="plus" disabled={!name.trim()}>
          Add category
        </Button>
      </form>
    </div>
  );
};
