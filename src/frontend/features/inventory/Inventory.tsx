import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { EmptyState, ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { SegmentedControl } from '@/frontend/components/form';
import { PageHeader } from '@/frontend/components/layout';
import { TablePagination } from '@/frontend/components/pagination';
import { Button } from '@/frontend/components/ui/button';
import { Card } from '@/frontend/components/ui/card';
import { ScrollArea } from '@/frontend/components/ui/scroll-area';
import { businessesService } from '@/frontend/features/businesses/services';
import { IsManagementRole } from '@/frontend/features/businesses/types';
import { useDebouncedValue } from '@/frontend/hooks/use-debounced-value';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { useItemDrawer } from '@/frontend/hooks/use-item-drawer';
import { usePagination } from '@/frontend/hooks/use-pagination';
import { Cn } from '@/frontend/lib/utils';
import { ImportModal } from './components/ImportModal';
import { InventoryFilters, type InventoryFilterState } from './components/InventoryFilters';
import { InventoryOverview } from './components/InventoryOverview';
import { InventoryTable } from './components/InventoryTable';
import { ItemFormModal } from './components/ItemFormModal';
import { KindLabel, KindOptions } from './lib/inventory-options';
import { inventoryService } from './services';
import { ItemFilterStatusTypeEnum, ItemKindTypeEnum, type ListItemsParams } from './types';

const EMPTY: InventoryFilterState = { search: '', category: '', zone: '', status: 'ALL' };

const PageViewEnum = { DASHBOARD: 'dashboard', TABLE: 'table' } as const;
type PageViewEnum = (typeof PageViewEnum)[keyof typeof PageViewEnum];

const statusFrom = (value: string | null): InventoryFilterState['status'] =>
  Object.values(ItemFilterStatusTypeEnum).find((s) => s === value) ?? 'ALL';

export const Inventory = () => {
  const business = businessesService.useBusiness();
  const { labels } = business.template;
  useDocumentTitle(labels.items);
  const [kind, setKind] = useState<ItemKindTypeEnum>(ItemKindTypeEnum.STOCK);
  const [filters, setFilters] = useState<InventoryFilterState>(EMPTY);
  const [dialog, setDialog] = useState<'new' | 'import' | null>(null);
  const [url, setUrl] = useSearchParams();
  // In the URL, so a refresh, Back or a shared link keeps the tab.
  const view = url.get('view') === PageViewEnum.TABLE ? PageViewEnum.TABLE : PageViewEnum.DASHBOARD;
  const search = useDebouncedValue(filters.search.trim());
  const drawer = useItemDrawer();
  const manager = IsManagementRole(business.role);

  const show = (next: PageViewEnum) =>
    setUrl((p) => {
      const copy = new URLSearchParams(p);
      copy.set('view', next);
      return copy;
    });

  /** From the dashboard tab to the table, filtered. */
  const review = (next: Partial<InventoryFilterState>) => {
    setKind(ItemKindTypeEnum.STOCK);
    setFilters({ ...EMPTY, ...next });
    show(PageViewEnum.TABLE);
  };

  const urlSearch = url.get('search');
  const urlStatus = url.get('status');
  useEffect(() => {
    if (urlSearch === null && urlStatus === null) return;
    setKind(ItemKindTypeEnum.STOCK);
    setFilters({ ...EMPTY, search: urlSearch ?? '', status: statusFrom(urlStatus) });
    setUrl(
      (p) => {
        const next = new URLSearchParams(p);
        next.delete('search');
        next.delete('status');
        next.set('view', PageViewEnum.TABLE);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }, [urlSearch, urlStatus, setUrl]);

  const params: ListItemsParams = {
    kind,
    search: search || undefined,
    category: filters.category || undefined,
    zone: kind === ItemKindTypeEnum.STOCK ? filters.zone || undefined : undefined,
    status: filters.status === 'ALL' ? undefined : filters.status,
  };
  const pagination = usePagination(params);
  const { data, isPending, isError, error, refetch, isFetching } = inventoryService.useGetItemsPage(params, pagination);
  const filtered = JSON.stringify(filters) !== JSON.stringify(EMPTY);
  const noun = KindOptions(labels).find((k) => k.value === kind)?.label.toLowerCase() ?? 'items';

  return (
    <div className={Cn('page', view === PageViewEnum.TABLE && 'page-fit')}>
      <PageHeader
        title={labels.items}
        description={`Everything you stock, make and sell. Select a row for details, history, ${labels.consume.toLowerCase()} and stock actions.`}
        actions={
          manager && (
            <>
              <Button variant="outline" icon="upload" onClick={() => setDialog('import')}>Import CSV</Button>
              <Button icon="plus" onClick={() => setDialog('new')}>Add {KindLabel(labels, kind).toLowerCase()}</Button>
            </>
          )
        }
      />
      <SegmentedControl
        label="Page view"
        tabs
        value={view}
        options={[
          { value: PageViewEnum.DASHBOARD, label: `${labels.item} dashboard` },
          { value: PageViewEnum.TABLE, label: `${labels.item} table` },
        ]}
        onChange={show}
      />
      {view === PageViewEnum.DASHBOARD ? (
        <InventoryOverview onReview={(status) => review({ status })} />
      ) : (
        <Card role="region" className="gap-0 overflow-hidden p-0 page-fit-body" aria-label={`${labels.item} table`}>
          <div className="table-head flex-none pt-3">
            <SegmentedControl label="What to show" tabs value={kind} options={KindOptions(labels)} onChange={(k) => (setKind(k), setFilters(EMPTY))} />
            <InventoryFilters
              kind={kind}
              value={filters}
              onChange={setFilters}
              searching={isFetching && !isPending}
              filtered={filtered}
              onClear={() => setFilters(EMPTY)}
            />
          </div>
          {data && data.total > 0 ? (
            <>
              <InventoryTable kind={kind} items={data.rows} selectedSku={drawer.sku} onSelect={drawer.open} />
              <TablePagination pagination={pagination} total={data.total} noun={noun} className="flex-none" />
            </>
          ) : (
            <ScrollArea className="flex-1">
              {isPending ? (
                <SkeletonRows rows={8} label="Loading items" />
              ) : isError ? (
                <ErrorState message={error.message} onRetry={() => refetch()} />
              ) : (
                <EmptyState
                  icon={filtered ? 'search' : 'box'}
                  title={filtered ? 'Nothing matches these filters' : `No ${noun} yet`}
                  action={
                    filtered ? (
                      <Button variant="outline" size="sm" onClick={() => setFilters(EMPTY)}>Clear filters</Button>
                    ) : (
                      manager && <Button size="sm" icon="plus" onClick={() => setDialog('new')}>Add the first one</Button>
                    )
                  }
                >
                  {filtered ? 'Try a different name or SKU, or widen the filters.' : kind === ItemKindTypeEnum.STOCK ? 'Add items one by one, or import your spreadsheet as CSV.' : undefined}
                </EmptyState>
              )}
            </ScrollArea>
          )}
        </Card>
      )}
      {dialog === 'new' && <ItemFormModal kind={kind} onClose={() => setDialog(null)} onSaved={(sku) => (setDialog(null), drawer.open(sku))} />}
      {dialog === 'import' && <ImportModal onClose={() => setDialog(null)} />}
    </div>
  );
};
