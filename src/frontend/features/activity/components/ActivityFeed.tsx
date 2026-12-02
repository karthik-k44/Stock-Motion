import { EmptyState, ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { DayLabel } from '@/frontend/utils/format';
import type { ActivityResponseType } from '../types';
import { ActivityItem } from './ActivityItem';

/** What the feed needs from a query: its entries (a whole list, or one page's rows) and its loading / error state. */
export type ActivityFeedQueryType = {
  data: ActivityResponseType[] | undefined;
  isPending: boolean;
  isError: boolean;
  error: { message: string } | null;
  refetch: () => unknown;
};

type Props = {
  query: ActivityFeedQueryType;
  compact?: boolean;
  grouped?: boolean;
  empty?: string;
};

export const ActivityFeed = ({ query: feed, compact, grouped, empty = 'No activity yet' }: Props) => {
  if (feed.isPending) return <SkeletonRows rows={compact ? 4 : 8} height={compact ? 36 : 48} label="Loading activity" />;
  if (feed.isError) return <ErrorState message={feed.error?.message ?? 'Could not load activity'} onRetry={() => feed.refetch()} />;
  const query = { data: feed.data ?? [] };
  if (!query.data.length) return <EmptyState icon="clock" title={empty} />;

  if (!grouped) {
    return (
      <ol className="feed">
        {query.data.map((a) => (
          <ActivityItem key={a.id} entry={a} compact={compact} />
        ))}
      </ol>
    );
  }

  const days = new Map<string, typeof query.data>();
  query.data.forEach((a) => {
    const label = DayLabel(a.at);
    days.set(label, [...(days.get(label) ?? []), a]);
  });
  return (
    <div className="feed-days">
      {[...days.entries()].map(([day, entries]) => (
        <section key={day} aria-label={day}>
          <h3 className="feed-day">{day}</h3>
          <ol className="feed">
            {entries.map((a) => (
              <ActivityItem key={a.id} entry={a} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
};
