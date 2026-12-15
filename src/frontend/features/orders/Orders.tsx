import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { EmptyState, ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { ClearFilters, SearchInput, SegmentedControl } from '@/frontend/components/form';
import { PageHeader } from '@/frontend/components/layout';
import { TablePagination } from '@/frontend/components/pagination';
import { Button } from '@/frontend/components/ui/button';
import { Card } from '@/frontend/components/ui/card';
import { paths } from '@/frontend/config/paths';
import { businessesService } from '@/frontend/features/businesses/services';
import { useDebouncedValue } from '@/frontend/hooks/use-debounced-value';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { usePagination } from '@/frontend/hooks/use-pagination';
import { Cn } from '@/frontend/lib/utils';
import { NewOrderModal } from './components/NewOrderModal';
import { OrderDetail } from './components/OrderDetail';
import { OrderList } from './components/OrderList';
import { ordersService } from './services';
import type { ListOrdersParams } from './types';

const OPEN = 'OPEN';
const CLOSED = 'CLOSED';

export const Orders = () => {
  const { template } = businessesService.useBusiness();
  const { labels, orderFlow } = template;
  useDocumentTitle(labels.orders);
  const navigate = useNavigate();
  const { number } = useParams();
  const [filter, setFilter] = useState(OPEN);
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const q = useDebouncedValue(search.trim());
  const open = ordersService.useGetOrders({ open: true });

  const params: ListOrdersParams =
    filter === OPEN ? { open: true } : filter === CLOSED ? { open: false } : { status: filter };
  const listParams: ListOrdersParams = { ...params, search: q || undefined };
  const pagination = usePagination(listParams);
  const list = ordersService.useGetOrdersPage(listParams, pagination);
  const filtered = filter !== OPEN || search !== '';
  const clear = () => (setFilter(OPEN), setSearch(''));
  const count = (status: string) => open.data?.filter((o) => o.status === status).length;
  const options = [
    { value: OPEN, label: 'Open', count: open.data?.length },
    ...orderFlow.filter((s) => !s.closed).map((s) => ({ value: s.status, label: s.label, count: count(s.status) })),
    { value: CLOSED, label: 'Closed' },
  ];

  return (
    <div className="page page-split">
      <PageHeader
        title={labels.orders}
        description={`${orderFlow.map((s) => s.label).join(' → ')}. Stock is reserved and used as each ${labels.order.toLowerCase()} moves along.`}
        actions={<Button icon="plus" onClick={() => setCreating(true)}>New {labels.order.toLowerCase()}</Button>}
      />
      <div className={Cn('split', number && 'split-detail-open')}>
        <Card role="region" className="gap-0 overflow-hidden p-0 split-list" aria-label={`${labels.order} list`}>
          <div className="filters filters-stack">
            <div className="flex items-center gap-2">
              <SearchInput label={`Search ${labels.orders.toLowerCase()}`} placeholder={`Number or ${labels.customer.toLowerCase()}…`} value={search} onChange={setSearch} busy={list.isFetching && !list.isPending} />
              <ClearFilters active={filtered} onClear={clear} />
            </div>
            <SegmentedControl label="Filter by stage" tabs size="sm" value={filter} options={options} onChange={setFilter} />
          </div>
          {list.isPending ? (
            <SkeletonRows rows={6} height={72} label="Loading" />
          ) : list.isError ? (
            <ErrorState message={list.error.message} onRetry={() => list.refetch()} />
          ) : !list.data.total ? (
            <EmptyState
              icon={filtered ? 'search' : 'orders'}
              title={`No ${labels.orders.toLowerCase()} here`}
              action={filtered ? <Button variant="outline" size="sm" onClick={clear}>Clear filters</Button> : <Button variant="outline" size="sm" onClick={() => setCreating(true)}>New {labels.order.toLowerCase()}</Button>}
            />
          ) : (
            <OrderList orders={list.data.rows} selected={number} />
          )}
          {list.data && <TablePagination pagination={pagination} total={list.data.total} noun={labels.orders.toLowerCase()} compact className="split-foot" />}
        </Card>
        <Card role="region" className="split-detail block p-4" aria-label="Detail">
          {number ? <OrderDetail key={number} number={number} /> : <EmptyState icon="orders" title={`Select a ${labels.order.toLowerCase()}`}>See its lines and the next step.</EmptyState>}
        </Card>
      </div>
      {creating && <NewOrderModal onClose={() => setCreating(false)} onSaved={(n) => (setCreating(false), navigate(paths.order(n)))} />}
    </div>
  );
};
