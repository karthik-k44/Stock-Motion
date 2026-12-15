import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/frontend/components/button';
import { Card } from '@/frontend/components/card';
import { EmptyState, ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { ClearFilters, SearchInput } from '@/frontend/components/form';
import { PageHeader } from '@/frontend/components/layout';
import { ConfirmManager } from '@/frontend/components/modal';
import { Pagination } from '@/frontend/components/pagination';
import { paths } from '@/frontend/config/paths';
import { businessesService } from '@/frontend/features/businesses/services';
import { IsManagementRole } from '@/frontend/features/businesses/types';
import { deliveriesService } from '@/frontend/features/deliveries/services';
import { useDebouncedValue } from '@/frontend/hooks/use-debounced-value';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { usePagination } from '@/frontend/hooks/use-pagination';
import { SupplierModal } from './components/SupplierModal';
import { suppliersService } from './services';
import type { SupplierResponseType } from './types';

export const Suppliers = () => {
  const business = businessesService.useBusiness();
  const { labels } = business.template;
  useDocumentTitle(labels.suppliers);
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search.trim());
  const pagination = usePagination(q);
  const { data, isPending, isError, error, refetch, isFetching } = suppliersService.useGetSuppliersPage(q || undefined, pagination);
  const remove = suppliersService.useDeleteSupplier();
  const reorder = deliveriesService.useReorder();
  const [editing, setEditing] = useState<SupplierResponseType | 'new' | null>(null);
  const manager = IsManagementRole(business.role);

  return (
    <div className="page">
      <PageHeader
        title={labels.suppliers}
        description={`Who you buy from, how long they take, and what's on the way from them.`}
        actions={manager && <Button variant="primary" icon="plus" onClick={() => setEditing('new')}>Add {labels.supplier.toLowerCase()}</Button>}
      />
      <Card flush>
        <div className="table-head">
          <h2 className="table-head-title">{labels.suppliers}</h2>
          <div className="filters">
            <SearchInput label={`Search ${labels.suppliers.toLowerCase()}`} placeholder="Name, contact or email…" value={search} onChange={setSearch} busy={isFetching && !isPending} />
            <ClearFilters active={search !== ''} onClear={() => setSearch('')} />
          </div>
        </div>
        {isPending ? (
          <SkeletonRows rows={5} label="Loading" />
        ) : isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !data.total ? (
          search ? (
            <EmptyState icon="search" title={`No ${labels.suppliers.toLowerCase()} match “${search.trim()}”`} action={<Button size="sm" onClick={() => setSearch('')}>Clear filters</Button>} />
          ) : (
            <EmptyState icon="store" title={`No ${labels.suppliers.toLowerCase()} yet`} action={manager && <Button size="sm" onClick={() => setEditing('new')}>Add one</Button>} />
          )
        ) : (
          <div className="table-wrap">
            <table className="table table-cards">
              <caption className="sr-only">{labels.suppliers}</caption>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Contact</th>
                  <th scope="col" className="num">Lead time</th>
                  <th scope="col" className="num">Items</th>
                  <th scope="col" className="num">On the way</th>
                  {manager && <th scope="col"><span className="sr-only">Actions</span></th>}
                </tr>
              </thead>
              <tbody>
                {data.rows.map((s) => (
                  <tr key={s.id}>
                    <th scope="row" data-label="Name"><span className="cell-strong">{s.name}</span></th>
                    <td data-label="Contact">
                      {s.contact || 'No contact'}
                      <span className="cell-sub">{[s.email, s.phone].filter(Boolean).join(' · ')}</span>
                    </td>
                    <td data-label="Lead time" className="num">{s.leadDays} day{s.leadDays === 1 ? '' : 's'}</td>
                    <td data-label="Items" className="num">{s.itemCount}</td>
                    <td data-label="On the way" className="num">{s.openDeliveries ? <Link className="link" to={paths.deliveries}>{s.openDeliveries}</Link> : 0}</td>
                    {manager && (
                      <td className="cell-actions">
                        <Button size="sm" variant="ghost" icon="refresh" title="Reorder low stock from them" aria-label={`Reorder low stock from ${s.name}`} disabled={s.id.startsWith('pending')} onClick={() => reorder.mutate(s.id)} />
                        <Button size="sm" variant="ghost" icon="edit" aria-label={`Edit ${s.name}`} onClick={() => setEditing(s)} />
                        <Button
                          size="sm"
                          variant="ghost"
                          icon="trash"
                          aria-label={`Delete ${s.name}`}
                          onClick={async () => {
                            const ok = await ConfirmManager.Ask({ title: `Delete ${s.name}?`, message: 'Items keep their stock; they just lose the link to this supplier.', confirmLabel: 'Delete', tone: 'danger' });
                            if (ok) remove.mutate(s.id);
                          }}
                        />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pagination pagination={pagination} total={data.total} noun={labels.suppliers.toLowerCase()} />}
      </Card>
      {editing && <SupplierModal supplier={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
};
