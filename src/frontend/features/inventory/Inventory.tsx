import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/frontend/components/button';
import { Card } from '@/frontend/components/card';
import { EmptyState, ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { SegmentedControl } from '@/frontend/components/form';
import { PageHeader } from '@/frontend/components/layout';
import { Pagination } from '@/frontend/components/pagination';
import { businessesService } from '@/frontend/features/businesses/services';
import { IsManagementRole } from '@/frontend/features/businesses/types';
import { useDebouncedValue } from '@/frontend/hooks/use-debounced-value';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { useItemDrawer } from '@/frontend/hooks/use-item-drawer';
import { usePagination } from '@/frontend/hooks/use-pagination';
import { FormatNumber } from '@/frontend/utils/format';
import { ImportModal } from './components/ImportModal';
import { InventoryFilters, type InventoryFilterState } from './components/InventoryFilters';
import { InventoryOverview } from './components/InventoryOverview';
import { InventoryTable } from './components/InventoryTable';
import { ItemFormModal } from './components/ItemFormModal';
import { KindLabel, KindOptions } from './lib/inventory-options';
import { inventoryService } from './services';
import { ItemFilterStatusTypeEnum, ItemKindTypeEnum, type ListItemsParams } from './types';

const EMPTY: InventoryFilterState = { search: '', category: '', zone: '', status: 'ALL' };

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
  const table = useRef<HTMLDivElement>(null);
  const search = useDebouncedValue(filters.search.trim());
  const drawer = useItemDrawer();
  const manager = IsManagementRole(business.role);

  /** Show a filtered list and bring it into view, from the overview above or from a link in the top bar. */
  const review = (next: Partial<InventoryFilterState>) => {
    setKind(ItemKindTypeEnum.STOCK);
    setFilters({ ...EMPTY, ...next });
    table.current?.scrollIntoView();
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
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
    table.current?.scrollIntoView();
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
    <div className="page">
      <PageHeader
        title={labels.items}
        description={`Everything you stock, make and sell. Select a row for details, history, ${labels.consume.toLowerCase()} and stock actions.`}
        actions={
          manager && (
            <>
              <Button icon="upload" onClick={() => setDialog('import')}>Import CSV</Button>
              <Button variant="primary" icon="plus" onClick={() => setDialog('new')}>Add {KindLabel(labels, kind).toLowerCase()}</Button>
            </>
          )
        }
      />
      <InventoryOverview onReview={(status) => review({ status })} />
      <div ref={table} className="table-anchor">
        <Card flush>
          <div className="table-head">
            <h2 className="table-head-title">{labels.items}</h2>
            <InventoryFilters
              kind={kind}
              value={filters}
              onChange={setFilters}
              searching={isFetching && !isPending}
              filtered={filtered}
              onClear={() => setFilters(EMPTY)}
            />
          </div>
          <SegmentedControl label="What to show" tabs className="table-tabs" value={kind} options={KindOptions(labels)} onChange={(k) => (setKind(k), setFilters(EMPTY))} />
          <p className="result-count" role="status" aria-live="polite">
            {data ? `${FormatNumber(data.total)} ${data.total === 1 ? 'item' : 'items'}${filtered ? ' match' : ''}` : 'Loading…'}
          </p>
          {isPending ? (
            <SkeletonRows rows={8} label="Loading items" />
          ) : isError ? (
            <ErrorState message={error.message} onRetry={() => refetch()} />
          ) : data.total === 0 ? (
            <EmptyState
              icon={filtered ? 'search' : 'box'}
              title={filtered ? 'Nothing matches these filters' : `No ${KindOptions(labels).find((k) => k.value === kind)?.label.toLowerCase()} yet`}
              action={
                filtered ? (
                  <Button size="sm" onClick={() => setFilters(EMPTY)}>Clear filters</Button>
                ) : (
                  manager && <Button size="sm" variant="primary" icon="plus" onClick={() => setDialog('new')}>Add the first one</Button>
                )
              }
            >
              {filtered ? 'Try a different name or SKU, or widen the filters.' : kind === ItemKindTypeEnum.STOCK ? 'Add items one by one, or import your spreadsheet as CSV.' : undefined}
            </EmptyState>
          ) : (
            <>
              <InventoryTable kind={kind} items={data.rows} selectedSku={drawer.sku} onSelect={drawer.open} />
              <Pagination pagination={pagination} total={data.total} noun={noun} />
            </>
          )}
        </Card>
      </div>
      {dialog === 'new' && <ItemFormModal kind={kind} onClose={() => setDialog(null)} onSaved={(sku) => (setDialog(null), drawer.open(sku))} />}
      {dialog === 'import' && <ImportModal onClose={() => setDialog(null)} />}
    </div>
  );
};
