import { useState } from 'react';
import { Link } from 'react-router';
import { EmptyState, ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { ClearFilters, SearchInput } from '@/frontend/components/form';
import { PageHeader } from '@/frontend/components/layout';
import { ConfirmManager } from '@/frontend/components/modal';
import { TablePagination } from '@/frontend/components/pagination';
import { Button } from '@/frontend/components/ui/button';
import { Card, CardContent } from '@/frontend/components/ui/card';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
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
        actions={manager && <Button icon="plus" onClick={() => setEditing('new')}>Add {labels.supplier.toLowerCase()}</Button>}
      />
      <Card className="overflow-hidden">
        <CardContent className="px-0">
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
              <EmptyState icon="search" title={`No ${labels.suppliers.toLowerCase()} match “${search.trim()}”`} action={<Button variant="outline" size="sm" onClick={() => setSearch('')}>Clear filters</Button>} />
            ) : (
              <EmptyState icon="store" title={`No ${labels.suppliers.toLowerCase()} yet`} action={manager && <Button variant="outline" size="sm" onClick={() => setEditing('new')}>Add one</Button>} />
            )
          ) : (
            <Table layout="cards">
              <TableCaption className="sr-only">{labels.suppliers}</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Name</TableHead>
                  <TableHead scope="col">Contact</TableHead>
                  <TableHead scope="col" className="num">Lead time</TableHead>
                  <TableHead scope="col" className="num">Items</TableHead>
                  <TableHead scope="col" className="num">On the way</TableHead>
                  {manager && <TableHead scope="col"><span className="sr-only">Actions</span></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.rows.map((s) => (
                  <TableRow key={s.id}>
                    <TableHead scope="row" data-label="Name"><span className="cell-strong">{s.name}</span></TableHead>
                    <TableCell data-label="Contact">
                      {s.contact || 'No contact'}
                      <span className="cell-sub">{[s.email, s.phone].filter(Boolean).join(' · ')}</span>
                    </TableCell>
                    <TableCell data-label="Lead time" className="num">{s.leadDays} day{s.leadDays === 1 ? '' : 's'}</TableCell>
                    <TableCell data-label="Items" className="num">{s.itemCount}</TableCell>
                    <TableCell data-label="On the way" className="num">{s.openDeliveries ? <Link className="link" to={paths.deliveries}>{s.openDeliveries}</Link> : 0}</TableCell>
                    {manager && (
                      <TableCell className="cell-actions">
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
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {data && <TablePagination pagination={pagination} total={data.total} noun={labels.suppliers.toLowerCase()} />}
        </CardContent>
      </Card>
      {editing && <SupplierModal supplier={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
};
