import type { CSSProperties } from 'react';
import { Icon } from '@/frontend/components/icon';
import { Text } from '@/frontend/components/text';
import { Badge } from '@/frontend/components/ui/badge';
import { Button } from '@/frontend/components/ui/button';
import { Progress } from '@/frontend/components/ui/progress';
import { Cn } from '@/frontend/lib/utils';
import { TONE_CLASSES } from '../lib/tones';
import type { WorldRowType } from '../types';

type Props = { row: WorldRowType; index: number; selected: boolean; onSelect: () => void };

export const TrackerRow = ({ row, index, selected, onSelect }: Props) => (
  <li className="world-row-in" style={{ '--i': Math.min(index, 12) } as CSSProperties}>
    <Button
      variant="unstyled"
      onClick={onSelect}
      aria-current={selected || undefined}
      aria-label={`${row.id}, ${row.text}, ${row.status.label}, ${row.note}`}
      className={Cn(
        'grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-xl border-0 px-2.5 py-2 text-left transition-colors @2xl:grid-cols-[130px_minmax(0,1fr)_120px_130px_16px] @2xl:gap-y-0',
        selected ? 'bg-primary-50' : 'bg-transparent hover:bg-sunken',
      )}
    >
      <span className="col-start-1 row-start-1 min-w-0 @2xl:col-auto @2xl:row-auto">
        <Text as="span" variant="code" className="block" truncate>
          {row.id}
        </Text>
        <Text as="span" variant="caption" className="block" truncate>
          {row.where}
        </Text>
      </span>
      <Text as="span" variant="small" tone="secondary" className="col-span-2 row-start-2 @2xl:col-span-1 @2xl:row-auto" truncate>
        {row.text}
      </Text>
      <span className="col-start-2 row-start-1 justify-self-end @2xl:col-auto @2xl:row-auto @2xl:justify-self-auto">
        <Badge variant={row.status.tone}>{row.status.label}</Badge>
      </span>
      <span className="col-span-2 row-start-3 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 @2xl:col-span-1 @2xl:row-auto @2xl:grid-cols-1">
        {row.progress && (
          <Progress aria-hidden value={row.progress.value} max={row.progress.max} className="min-w-12" indicatorClassName={TONE_CLASSES[row.status.tone].bar} />
        )}
        <Text as="span" variant="caption" className={Cn(!row.progress && 'col-span-2 @2xl:col-span-1')} truncate>
          {row.note}
        </Text>
      </span>
      <Icon name="chevronRight" size={15} className="hidden text-muted-foreground @2xl:block" />
    </Button>
  </li>
);
