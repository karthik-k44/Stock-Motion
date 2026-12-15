import { Check, Pencil, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ConfirmDelete } from '@/frontend/components/modal';
import { Badge } from '@/frontend/components/ui/badge';
import { Button } from '@/frontend/components/ui/button';
import { Card } from '@/frontend/components/ui/card';
import { Input } from '@/frontend/components/ui/input';
import { Label } from '@/frontend/components/ui/label';
import { Cn } from '@/frontend/lib/utils';
import { FormatDate } from '@/frontend/utils/format';
import { BusinessInitials } from '../lib/business-initials';
import { businessesService } from '../services';
import { BaseRoleTypeEnum, type BusinessResponseType, type TemplateResponseType } from '../types';

type Props = {
  business: BusinessResponseType;
  template: TemplateResponseType | undefined;
  current: boolean;
  onOpen: () => void;
};

const Fact = ({ label, value }: { label: string; value: string }) => (
  <div className="min-w-0">
    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt>
    <dd className="m-0 mt-0.5 truncate text-[13px] font-medium text-ink">{value}</dd>
  </div>
);

export const InventoryCard = ({ business, template, current, onOpen }: Props) => {
  const rename = businessesService.useRenameBusiness();
  const remove = businessesService.useDeleteBusiness();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [name, setName] = useState(business.name);
  const trimmed = name.trim();
  const owner = business.role === BaseRoleTypeEnum.OWNER;
  const role = template?.roles.find((r) => r.code === business.role)?.label ?? business.role;

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmed || trimmed === business.name) return setEditing(false);
    rename.mutate({ id: business.id, name: trimmed }, { onSuccess: () => setEditing(false) });
  };

  return (
    <Card asChild className={Cn(
      'p-5 transition-colors gap-0',
      current ? 'border-primary-300 ring-1 ring-primary-200' : 'border-line hover:border-primary-200',
    )}>
      <article aria-current={current || undefined}>
        <header className="flex items-start gap-3">
          <span className="switcher-avatar size-11 text-[15px]" aria-hidden>
            {BusinessInitials(business.name)}
          </span>
          <div className="min-w-0 flex-1">
            {editing ? (
              <form className="flex items-center gap-1.5" onSubmit={save}>
                <Label htmlFor={`rename-${business.id}`} className="sr-only">
                  New name for {business.name}
                </Label>
                <Input
                  id={`rename-${business.id}`}
                  autoFocus
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && (setName(business.name), setEditing(false))}
                  className="h-8 rounded-lg text-[14px] font-semibold shadow-none md:text-[14px]"
                />
                <Button type="submit" size="icon" className="size-8 flex-none rounded-lg" aria-label="Save name" disabled={rename.isPending || !trimmed}>
                  <Check className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 flex-none rounded-lg"
                  aria-label="Cancel renaming"
                  onClick={() => (setName(business.name), setEditing(false))}
                >
                  <X className="size-4" />
                </Button>
              </form>
            ) : (
              <div className="flex items-center gap-1">
                <h3 className="m-0 truncate text-[16px] font-bold text-ink" title={business.name}>
                  {business.name}
                </h3>
                {owner && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 flex-none rounded-md text-muted-foreground hover:text-ink"
                    aria-label={`Rename ${business.name}`}
                    onClick={() => setEditing(true)}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                )}
              </div>
            )}
            <p className="m-0 mt-0.5 truncate text-[13px] text-muted-foreground">{template?.name ?? 'Inventory'}</p>
          </div>
          {current && <Badge variant="info" dot>Current</Badge>}
        </header>

        <dl className="m-0 mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4">
          <Fact label="Your role" value={role} />
          <Fact label="Currency" value={business.currency} />
          <Fact label="Since" value={FormatDate(business.createdAt)} />
        </dl>

        <div className="mt-5 flex items-center gap-2 pt-1">
          <Button className="h-9 flex-1 rounded-lg font-semibold" variant={current ? 'outline' : 'default'} onClick={onOpen}>
            {current ? owner ? 'Go to dashboard' : 'Back to work' : 'Open this inventory'}
          </Button>
          {owner && (
            <Button
              variant="outline"
              className="h-9 rounded-lg border-danger/30 font-semibold text-danger hover:bg-danger-bg hover:text-danger"
              onClick={() => setConfirming(true)}
            >
              <Trash2 className="size-4" aria-hidden /> Delete
            </Button>
          )}
        </div>
        {confirming && (
          <ConfirmDelete
            open
            title={`Delete ${business.name}?`}
            description={
              <>
                <strong className="text-ink">{business.name}</strong> disappears for everyone on its team and its place on your plan is freed. Its records are kept,
                not erased.
              </>
            }
            confirmLabel="Delete inventory"
            loading={remove.isPending}
            onConfirm={() => remove.mutate({ id: business.id, name: business.name }, { onSuccess: () => setConfirming(false) })}
            onClose={() => setConfirming(false)}
          />
        )}
      </article>
    </Card>
  );
};
