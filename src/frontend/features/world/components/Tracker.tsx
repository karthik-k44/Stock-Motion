import { Link } from 'react-router';
import { ClearFilters, SearchInput, SegmentedControl } from '@/frontend/components/form';
import { Text } from '@/frontend/components/text';
import { Button } from '@/frontend/components/ui/button';
import { Card } from '@/frontend/components/ui/card';
import { ScrollArea } from '@/frontend/components/ui/scroll-area';
import { paths } from '@/frontend/config/paths';
import { SameSelection } from '../lib/selection';
import type { WorldContextType, WorldRowType, WorldSelectionType, WorldTrackerTabType } from '../types';
import { TrackerRow } from './TrackerRow';

type Props = {
  ctx: WorldContextType;
  tab: WorldTrackerTabType;
  onTab: (tab: WorldTrackerTabType) => void;
  counts: Record<WorldTrackerTabType, number>;
  rows: WorldRowType[];
  query: string;
  onQuery: (q: string) => void;
  selection: WorldSelectionType | null;
  onSelect: (s: WorldSelectionType) => void;
};

const VIEW_ALL: Record<WorldTrackerTabType, string> = { deliveries: paths.deliveries, orders: paths.orders, alerts: paths.inventoryTable };
const TABS: WorldTrackerTabType[] = ['deliveries', 'orders', 'alerts'];

/** A tab's name on a phone: the label's last word ("Incoming deliveries" → "Deliveries", "Sales orders" → "Orders"). */
const Short = (label: string) => {
  const last = label.trim().split(/\s+/).at(-1) ?? label;
  return last.charAt(0).toUpperCase() + last.slice(1);
};

export const Tracker = ({ ctx, tab, onTab, counts, rows, query, onQuery, selection, onSelect }: Props) => {
  const { labels } = ctx.template;
  const label: Record<WorldTrackerTabType, string> = { deliveries: labels.deliveries, orders: labels.orders, alerts: 'Stock alerts' };
  const searching = query.trim().length > 0;
  const empty = searching
    ? `Nothing matches “${query.trim()}”.`
    : { deliveries: `No ${labels.deliveries.toLowerCase()} on the way.`, orders: `No open ${labels.orders.toLowerCase()}.`, alerts: 'Everything is in stock.' }[tab];

  const options = TABS.map((id) => ({
    value: id,
    label: (
      <>
        <span className="@2xl:hidden">{id === 'alerts' ? 'Alerts' : Short(label[id])}</span>
        <span className="hidden @2xl:inline">{label[id]}</span>
      </>
    ),
    count: counts[id],
  }));

  return (
    <Card asChild className="world-tracker @container gap-2 border-line p-3">
      <section aria-label="Tracking">
        <div className="filters flex flex-wrap items-center gap-2 border-0 p-0">
          <SearchInput
            label={`Search ${labels.items.toLowerCase()}, ${labels.orders.toLowerCase()} and ${labels.deliveries.toLowerCase()}`}
            placeholder={`Search ${labels.items.toLowerCase()}, ${labels.orders.toLowerCase()}…`}
            value={query}
            onChange={onQuery}
          />
          <ClearFilters active={searching} onClear={() => onQuery('')} />
          {!searching && (
            <Button asChild variant="outline" size="sm" className="h-8 flex-none rounded-lg font-semibold">
              <Link to={VIEW_ALL[tab]}>View all</Link>
            </Button>
          )}
        </div>
        <SegmentedControl
          label="Track"
          tabs
          size="sm"
          value={searching ? ('' as WorldTrackerTabType) : tab}
          options={options}
          onChange={(id) => (onQuery(''), onTab(id))}
        />
        {/* Re-keyed on every tab / search so the rows animate in again. */}
        <div role="region" aria-label={searching ? 'Search results' : label[tab]}>
          <ScrollArea className="h-56 @2xl:h-52">
            {rows.length ? (
              <ul key={searching ? `q:${query}` : tab} className="m-0 grid gap-0.5 pr-2">
                {rows.map((r, i) => (
                  <TrackerRow key={r.key} index={i} row={r} selected={SameSelection(selection, r.select)} onSelect={() => onSelect(r.select)} />
                ))}
              </ul>
            ) : (
              <Text variant="small" tone="muted" className="grid h-56 place-items-center px-4 text-center @2xl:h-52">
                {empty}
              </Text>
            )}
          </ScrollArea>
        </div>
      </section>
    </Card>
  );
};
