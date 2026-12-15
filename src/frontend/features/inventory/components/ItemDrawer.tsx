import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { ConfirmManager } from '@/frontend/components/modal';
import { Button } from '@/frontend/components/ui/button';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/frontend/components/ui/sheet';
import { paths } from '@/frontend/config/paths';
import { useCanOpen } from '@/frontend/features/businesses/lib/role-tabs';
import { businessesService } from '@/frontend/features/businesses/services';
import { AppTabEnum, IsManagementRole } from '@/frontend/features/businesses/types';
import { useItemDrawer } from '@/frontend/hooks/use-item-drawer';
import { CategoryColor } from '@/frontend/utils/category';
import { categoriesService, inventoryService } from '../services';
import { ItemKindTypeEnum } from '../types';
import { AdjustStockModal } from './AdjustStockModal';
import { ItemFormModal } from './ItemFormModal';
import { ItemMovements } from './ItemMovements';
import { ItemOpenWork } from './ItemOpenWork';
import { ItemStats } from './ItemStats';
import { RecipeSection } from './RecipeSection';
import { RelocateModal } from './RelocateModal';
import { StockStatusBadge } from './StockStatusBadge';

/** The one item detail panel — opened from any screen via `?item=SKU`. */
export const ItemDrawer = () => {
  const { sku, open, close } = useItemDrawer();
  const navigate = useNavigate();
  const business = businessesService.useBusiness();
  const { labels } = business.template;
  const { data: categories } = categoriesService.useGetCategories();
  const { data: item, isPending, isError, error, refetch } = inventoryService.useGetItem(sku);
  const archive = inventoryService.useArchiveItem();
  const [dialog, setDialog] = useState<'adjust' | 'relocate' | 'edit' | null>(null);
  const manager = IsManagementRole(business.role);
  const canOpen = useCanOpen();
  const stocked = item?.kind === ItemKindTypeEnum.STOCK;

  const archiveItem = async () => {
    if (!item) return;
    const ok = await ConfirmManager.Ask({ title: `Archive ${item.name}?`, message: 'It disappears from lists and frees its location. Its history is kept.', confirmLabel: 'Archive', tone: 'danger' });
    if (ok) archive.mutate(item.sku, { onSuccess: close });
  };

  return (
    <Sheet open={Boolean(sku)} onOpenChange={(next) => !next && close()}>
      <SheetContent aria-describedby={undefined} className="w-full gap-0 sm:max-w-130">
        <SheetHeader className="border-b border-line px-5 pt-4.5 pb-3.5">
          <SheetTitle className="m-0 pr-8 text-lg leading-snug font-bold">{item?.name ?? sku ?? ''}</SheetTitle>
          {item && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] text-ink-2">
              <span className="mono">{item.sku}</span>
              <span className="cat">
                <span className="cat-swatch" style={{ background: CategoryColor(categories, item.category) }} aria-hidden />
                {categoriesService.CategoryName(categories, item.category)}
              </span>
              <StockStatusBadge item={item} />
            </div>
          )}
        </SheetHeader>
        <div className="grid min-h-0 flex-1 content-start gap-5.5 overflow-y-auto px-5 py-4.5">
          {isPending ? (
            <SkeletonRows rows={5} height={56} label="Loading item" />
          ) : isError ? (
            <ErrorState message={error.message} onRetry={() => refetch()} />
          ) : (
            <>
              <ItemStats item={item} />
              {item.kind === ItemKindTypeEnum.MADE && (
                <section className="drawer-section" aria-labelledby="recipe-h">
                  <h3 id="recipe-h" className="section-title">Made from</h3>
                  <RecipeSection key={item.sku} item={item} canEdit={manager} onOpen={open} />
                </section>
              )}
              {stocked && (
                <section className="drawer-section" aria-labelledby="loc-h">
                  <h3 id="loc-h" className="section-title">{labels.location} &amp; {labels.supplier.toLowerCase()}</h3>
                  <p>
                    <span className="mono strong">{item.location ?? 'Not stored yet'}</span>
                    <span className="muted"> · {item.supplierName ?? `no ${labels.supplier.toLowerCase()}`}</span>
                  </p>
                  {item.usedIn.length > 0 && (
                    <p className="muted small">
                      Used in {item.usedIn.map((u, i) => (
                        <span key={u.sku}>{i > 0 && ', '}<Button variant="link" size="inline" onClick={() => open(u.sku)}>{u.name}</Button> ({u.qty} {item.unit})</span>
                      ))}
                    </p>
                  )}
                </section>
              )}
              <section className="drawer-section" aria-labelledby="work-h">
                <h3 id="work-h" className="section-title">Open work</h3>
                <ItemOpenWork item={item} />
              </section>
              {stocked && (
                <section className="drawer-section" aria-labelledby="mv-h">
                  <h3 id="mv-h" className="section-title">Stock movements</h3>
                  <ItemMovements movements={item.movements} unit={item.unit} />
                </section>
              )}
              {dialog === 'adjust' && <AdjustStockModal item={item} onClose={() => setDialog(null)} />}
              {dialog === 'relocate' && <RelocateModal item={item} onClose={() => setDialog(null)} />}
              {dialog === 'edit' && <ItemFormModal item={item} onClose={() => setDialog(null)} onSaved={() => setDialog(null)} />}
            </>
          )}
        </div>
        {item && (
          <SheetFooter className="flex-row flex-wrap border-t border-line bg-sunken px-5 py-3.5">
            {stocked && canOpen(AppTabEnum.INVENTORY) && <Button icon="sliders" onClick={() => setDialog('adjust')}>Adjust stock</Button>}
            {stocked && canOpen(AppTabEnum.INVENTORY) && <Button variant="outline" icon="move" onClick={() => setDialog('relocate')}>Move</Button>}
            {stocked && canOpen(AppTabEnum.WORLD) && <Button variant="outline" icon="locate" onClick={() => navigate(paths.locateItem(item.sku))}>Show in world</Button>}
            {manager && <Button variant="outline" icon="edit" onClick={() => setDialog('edit')}>Edit</Button>}
            {manager && <Button variant="ghost" icon="trash" aria-label="Archive" title="Archive" loading={archive.isPending} onClick={archiveItem} />}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
};
