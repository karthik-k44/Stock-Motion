import { ChevronRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { EmptyState } from '@/frontend/components/feedback';
import { Button } from '@/frontend/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/frontend/components/ui/collapsible';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { businessesService } from '@/frontend/features/businesses/services';
import { NiceMax } from '@/frontend/utils/chart';
import { FormatMoney, FormatMoneyCompact } from '@/frontend/utils/format';
import { CategoryLabel, type CategoryValueType } from '../lib/inventory-stats';
import { categoriesService } from '../services';

const SERIES = [
  { key: 'available', label: 'Available', className: 'seg-available' },
  { key: 'reserved', label: 'Reserved', className: 'seg-reserved' },
  { key: 'incoming', label: 'Incoming', className: 'seg-incoming' },
] as const;

const TICKS = [0, 0.25, 0.5, 0.75, 1];

type Props = { rows: CategoryValueType[]; className?: string };

export const StockValueChart = ({ rows, className }: Props) => {
  const { currency } = businessesService.useBusiness();
  const { data: categories } = categoriesService.useGetCategories();
  const money = (n: number) => FormatMoney(n, currency);
  const name = (category: string) => CategoryLabel(category, (code) => categoriesService.CategoryName(categories, code));
  const top = NiceMax(Math.max(0, ...rows.map((r) => r.total)));

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Stock value by category</CardTitle>
        <CardDescription>At cost, including what is on its way</CardDescription>
      </CardHeader>
      <CardContent>
        {!rows.length ? (
          <EmptyState icon="box" title="Nothing in stock to chart yet" />
        ) : (
          <>
            <div className="columns" style={{ '--columns': rows.length } as CSSProperties}>
              <div className="columns-grid" aria-hidden>
                {TICKS.map((t) => (
                  <div key={t} className="columns-tick" style={{ bottom: `${t * 100}%` }}>
                    <span>{FormatMoneyCompact(t * top, currency)}</span>
                  </div>
                ))}
              </div>
              <ul className="columns-plot" aria-label="Stock value by category">
                {rows.map((r) => {
                  const stack = `${(r.total / top) * 100}%`;
                  return (
                    <li
                      key={r.category}
                      className="column"
                      tabIndex={0}
                      style={{ '--stack': stack } as CSSProperties}
                      aria-label={`${name(r.category)}: ${SERIES.map((s) => `${money(r[s.key])} ${s.label.toLowerCase()}`).join(', ')}`}
                    >
                      <span className="column-stack" style={{ height: stack }} aria-hidden>
                        {SERIES.map((s) => r[s.key] > 0 && <span key={s.key} className={`column-seg ${s.className}`} style={{ flexGrow: r[s.key] }} />)}
                      </span>
                      <span className="column-tip" aria-hidden>
                        <span className="column-tip-name">{name(r.category)}</span>
                        {SERIES.map((s) => (
                          <span key={s.key} className="column-tip-row">
                            <span className={`column-key ${s.className}`} />
                            {s.label}
                            <strong>{money(r[s.key])}</strong>
                          </span>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="columns-axis" aria-hidden>
                {rows.map((r) => (
                  <span key={r.category} title={name(r.category)}>
                    {name(r.category)}
                  </span>
                ))}
              </div>
            </div>
            <ul className="chart-legend columns-legend">
              {SERIES.map((s) => (
                <li key={s.key}>
                  <span className={`legend-dot ${s.className}`} aria-hidden />
                  {s.label}
                </li>
              ))}
            </ul>
            <Collapsible className="mt-3 text-[12.5px]">
              <CollapsibleTrigger asChild>
                <Button variant="link" size="inline" className="group/toggle text-[12.5px] font-medium">
                  <ChevronRight className="size-3.5 transition-transform group-data-[state=open]/toggle:rotate-90" aria-hidden />
                  View as table
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2">
                <Table density="compact">
                  <TableHeader>
                    <TableRow>
                      <TableHead scope="col">Category</TableHead>
                      {SERIES.map((s) => (
                        <TableHead key={s.key} scope="col" className="num">{s.label}</TableHead>
                      ))}
                      <TableHead scope="col" className="num">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((r) => (
                      <TableRow key={r.category}>
                        <TableHead scope="row">{name(r.category)}</TableHead>
                        {SERIES.map((s) => (
                          <TableCell key={s.key} className="num">{money(r[s.key])}</TableCell>
                        ))}
                        <TableCell className="num">{money(r.total)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CollapsibleContent>
            </Collapsible>
          </>
        )}
      </CardContent>
    </Card>
  );
};
