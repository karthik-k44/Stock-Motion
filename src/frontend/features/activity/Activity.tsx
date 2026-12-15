import { useState } from 'react';
import { ClearFilters, OptionSelect, SearchInput } from '@/frontend/components/form';
import { PageHeader } from '@/frontend/components/layout';
import { TablePagination } from '@/frontend/components/pagination';
import { Card } from '@/frontend/components/ui/card';
import { ScrollArea } from '@/frontend/components/ui/scroll-area';
import { teamService } from '@/frontend/features/team/services';
import { useDebouncedValue } from '@/frontend/hooks/use-debounced-value';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { usePagination } from '@/frontend/hooks/use-pagination';
import { ActivityFeed } from './components/ActivityFeed';
import { KIND_OPTIONS } from './lib/activity-presets';
import { activityService } from './services';
import type { ActivityKindTypeEnum, ListActivityParams } from './types';

export const Activity = () => {
  useDocumentTitle('Activity history');
  const [kind, setKind] = useState<ActivityKindTypeEnum | ''>('');
  const [accountId, setAccountId] = useState('');
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search.trim());
  const { data: members = [] } = teamService.useGetMembers();
  const params: ListActivityParams = { kind: kind || undefined, accountId: accountId || undefined, search: q || undefined };
  const pagination = usePagination(params);
  const page = activityService.useGetActivityPage(params, pagination);
  const filtered = Boolean(kind || accountId || search);
  const clear = () => {
    setKind('');
    setAccountId('');
    setSearch('');
  };

  return (
    <div className="page page-fit">
      <PageHeader title="Activity history" description="Everything that happened in this business, who did it and when: deliveries, counts, reservations, stock used and team changes." />
      <Card role="region" className="gap-0 overflow-hidden p-0 page-fit-body" aria-label="Activity">
        <div className="filters flex-none">
          <SearchInput label="Search activity" placeholder="Search messages, SKUs, numbers…" value={search} onChange={setSearch} busy={page.isFetching && !page.isPending} />
          <OptionSelect aria-label="Filter by type" value={kind} options={KIND_OPTIONS} onChange={(v) => setKind(v as ActivityKindTypeEnum | '')} />
          <OptionSelect aria-label="Filter by person" value={accountId} options={[{ value: '', label: 'Everyone' }, ...members.map((m) => ({ value: m.accountId, label: m.name }))]} onChange={setAccountId} />
          <ClearFilters active={filtered} onClear={clear} />
        </div>
        <ScrollArea className="flex-1" viewportProps={{ className: 'p-4', tabIndex: 0, role: 'region', 'aria-label': 'Activity entries' }}>
          <ActivityFeed
            query={{ data: page.data?.rows, isPending: page.isPending, isError: page.isError, error: page.error, refetch: page.refetch }}
            grouped
            empty={filtered ? 'Nothing matches these filters' : 'No activity yet'}
          />
        </ScrollArea>
        {page.data && <TablePagination pagination={pagination} total={page.data.total} noun="entries" className="flex-none" />}
      </Card>
    </div>
  );
};
