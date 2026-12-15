import type { KeyboardEvent, ReactNode } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/frontend/components/ui/toggle-group';
import { Cn } from '@/frontend/lib/utils';

/** `label` may be rich (e.g. a short name on phones and a long one on wide screens). */
type Segment<T extends string> = { value: T; label: ReactNode; count?: number };

type SegmentedControlProps<T extends string> = {
  label: string;
  value: T;
  options: Segment<T>[];
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  /** Underlined tabs instead of a pill, for switching what a whole card shows */
  tabs?: boolean;
  className?: string;
};

const STEP: Record<string, 1 | -1> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

const PILL = 'flex-wrap gap-0.5 rounded-[10px] border border-line-strong bg-surface p-0.5';
const PILL_ITEM =
  'rounded-[7px] font-medium text-ink-2 hover:bg-transparent hover:text-ink data-[state=on]:bg-primary-50 data-[state=on]:font-semibold data-[state=on]:text-primary-800';
/** The lines are inset shadows: the row scrolls sideways, which would clip anything hanging below it. */
const TABS = 'w-auto overflow-x-auto rounded-none shadow-[inset_0_-1px_0_var(--color-line)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';
const TABS_ITEM =
  'rounded-none font-medium text-muted-foreground hover:bg-transparent hover:text-ink focus-visible:ring-inset data-[state=on]:bg-transparent data-[state=on]:text-ink data-[state=on]:shadow-[inset_0_-2px_0_var(--color-primary-500)]';

/** One choice of a few (shadcn/ui ToggleGroup, read out as radio buttons). Arrow keys choose as they move. */
export const SegmentedControl = <T extends string>({ label, value, options, onChange, size = 'md', tabs, className }: SegmentedControlProps<T>) => {
  const small = size === 'sm';
  const onKeyDown = (e: KeyboardEvent) => {
    const step = STEP[e.key];
    if (!step) return;
    const i = options.findIndex((o) => o.value === value);
    onChange(options[(i + step + options.length) % options.length].value);
  };
  const itemSize = tabs ? (small ? 'h-8.5 px-2 text-[13px]' : 'h-9.5 px-3.5') : small ? 'h-6.5 px-2.25 text-[12.5px]' : 'h-7.5 px-3 text-[13.5px]';
  return (
    <ToggleGroup
      type="single"
      role="radiogroup"
      aria-label={label}
      value={value}
      // Choosing the chosen one again would clear it: one option always stays on.
      onValueChange={(next) => next && onChange(next as T)}
      onKeyDown={onKeyDown}
      className={Cn(tabs ? TABS : PILL, tabs && small && 'gap-0', className)}
    >
      {options.map((o) => (
        <ToggleGroupItem key={o.value} value={o.value} className={Cn('group/segment min-w-0 gap-1.5', tabs ? TABS_ITEM : PILL_ITEM, itemSize)}>
          {o.label}
          {o.count !== undefined && (
            <span className="text-[11px] font-semibold text-muted-foreground group-data-[state=on]/segment:text-primary-700">{o.count}</span>
          )}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
};
