import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect } from 'react';
import { Select } from '@/frontend/components/form';
import { Button } from '@/frontend/components/ui/button';
import { PAGE_SIZES, type PaginationType } from '@/frontend/hooks/use-pagination';
import { Cn } from '@/frontend/lib/utils';
import { FormatNumber } from '@/frontend/utils/format';

type PaginationProps = {
  pagination: PaginationType;
  total: number;
  /** What a row is, for the range text: "26–50 of 132 orders" */
  noun?: string;
  /** Narrow lists (a split view's list column): range and arrows only, no page numbers or size picker */
  compact?: boolean;
  className?: string;
};

/** The page numbers to show: always the first and last, the current one with a neighbour each side, gaps as null. */
const Pages = (current: number, last: number): (number | null)[] => {
  const keep = new Set([1, last, current - 1, current, current + 1].filter((p) => p >= 1 && p <= last));
  const sorted = [...keep].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? [null, p] : [p]));
};

const PAGE_BUTTON = 'h-8 min-w-8 rounded-lg px-2 text-[13px] font-semibold tabular-nums';

export const Pagination = ({ pagination, total, noun = 'rows', compact, className }: PaginationProps) => {
  const { page, pageSize, setPage, setPageSize } = pagination;
  const last = Math.max(1, Math.ceil(total / pageSize));
  const from = total ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(total, page * pageSize);

  // Deleting the last rows of the last page (or a live update) can leave the page past the end: step back.
  useEffect(() => {
    if (total > 0 && page > last) setPage(last);
  }, [page, last, total, setPage]);

  if (total === 0) return null;

  return (
    <nav
      aria-label="Pages"
      className={Cn('flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-4 py-2.5 text-[13px] text-muted-foreground', className)}
    >
      <p className="m-0 tabular-nums" role="status" aria-live="polite">
        <span className="font-semibold text-ink">
          {FormatNumber(from)} to {FormatNumber(to)}
        </span>{' '}
        of {FormatNumber(total)} {noun}
      </p>
      <div className="flex items-center gap-3">
        {!compact && (
          <label className="flex items-center gap-2">
            <span className="whitespace-nowrap">Rows</span>
            <Select
              aria-label="Rows per page"
              className="w-18 min-w-0"
              value={String(pageSize)}
              options={PAGE_SIZES.map((n) => ({ value: String(n), label: String(n) }))}
              onChange={(v) => setPageSize(Number(v))}
            />
          </label>
        )}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="size-8 rounded-lg" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft className="size-4" />
          </Button>
          {compact ? (
            <span className="px-1.5 whitespace-nowrap tabular-nums">
              {page} / {last}
            </span>
          ) : (
            Pages(page, last).map((p, i) =>
              p === null ? (
                <span key={`gap-${i}`} className="px-1" aria-hidden>
                  …
                </span>
              ) : (
                <Button
                  key={p}
                  variant="ghost"
                  aria-label={`Page ${p}`}
                  aria-current={p === page ? 'page' : undefined}
                  onClick={() => setPage(p)}
                  className={Cn(PAGE_BUTTON, p === page ? 'bg-primary-50 text-primary-800 hover:bg-primary-100' : 'text-ink-2')}
                >
                  {p}
                </Button>
              ),
            )
          )}
          <Button variant="ghost" size="icon" className="size-8 rounded-lg" aria-label="Next page" disabled={page >= last} onClick={() => setPage(page + 1)}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </nav>
  );
};
