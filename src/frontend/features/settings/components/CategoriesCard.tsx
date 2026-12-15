import { X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/frontend/components/ui/badge';
import { Button } from '@/frontend/components/ui/button';
import { Card } from '@/frontend/components/ui/card';
import { Input } from '@/frontend/components/ui/input';
import { categoriesService } from '@/frontend/features/inventory/services';
import { CategoryColor } from '@/frontend/utils/category';

export const CategoriesCard = () => {
  const { data: categories = [] } = categoriesService.useGetCategories();
  const create = categoriesService.useCreateCategory();
  const remove = categoriesService.useDeleteCategory();
  const [name, setName] = useState('');

  return (
    <Card className="p-4 grid gap-4">
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Categories">
        {categories.map((c) => {
          const removable = c.itemCount === 0 && !c.code.startsWith('pending');
          return (
            <li key={c.code} className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-surface pr-1.5 pl-3 text-[13px] font-medium text-ink">
              <span className="size-2.5 rounded-full" style={{ background: CategoryColor(categories, c.code) }} aria-hidden />
              {c.name}
              <Badge variant="secondary" size="sm" className="text-muted-foreground tabular-nums" title={`${c.itemCount} items`}>{c.itemCount}</Badge>
              {removable ? (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="size-5 rounded-full text-muted-foreground hover:bg-danger-bg hover:text-danger"
                  aria-label={`Remove ${c.name}`}
                  onClick={() => remove.mutate(c.code)}
                >
                  <X className="size-3" />
                </Button>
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
        <Button variant="outline" type="submit" icon="plus" disabled={!name.trim()}>
          Add category
        </Button>
      </form>
    </Card>
  );
};
