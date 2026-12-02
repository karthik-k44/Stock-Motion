import { Icon } from '@/frontend/components/icon';
import { Text } from '@/frontend/components/text';
import { Cn } from '@/frontend/lib/utils';
import { FormatMoney, FormatNumber } from '@/frontend/utils/format';
import { TONE_CLASSES } from '../lib/tones';
import type { WorldKpiType } from '../types';
import { AnimatedNumber } from './AnimatedNumber';

type Props = { kpis: WorldKpiType[]; currency: string; animate: boolean };

export const KpiBar = ({ kpis, currency, animate }: Props) => (
  <section aria-label="Today at a glance" className="world-kpis grid grid-cols-2 gap-2.5 @4xl/world:grid-cols-4 @4xl/world:gap-3">
    {kpis.map((k) => (
      <div key={k.key} className="flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-3 shadow-card @2xl/world:p-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className={Cn('grid size-7 flex-none place-items-center rounded-lg @2xl/world:size-8', TONE_CLASSES[k.tone].soft)} aria-hidden>
            <Icon name={k.icon} size={15} />
          </span>
          <Text variant="caption" weight="semibold" className="min-w-0" truncate title={k.label}>
            {k.label}
          </Text>
        </div>
        <div className="mt-2 flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
          <Text variant="metric" as="span" className="min-w-0 text-xl break-all @2xl/world:text-2xl">
            <AnimatedNumber value={k.value} animate={animate} format={(n) => (k.format === 'money' ? FormatMoney(n, currency) : FormatNumber(Math.round(n)))} />
          </Text>
          {k.chip && (
            <Text variant="caption" weight="semibold" tone="inherit" as="span" className={Cn('rounded-full px-2 py-0.5 whitespace-nowrap', TONE_CLASSES[k.chip.tone].soft)}>
              {k.chip.text}
            </Text>
          )}
        </div>
        <Text variant="caption" className="mt-1 line-clamp-2" title={k.sub}>
          {k.sub}
        </Text>
      </div>
    ))}
  </section>
);
