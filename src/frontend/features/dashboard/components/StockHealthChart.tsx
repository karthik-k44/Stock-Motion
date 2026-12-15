import { ChevronRight } from 'lucide-react';
import { Button } from '@/frontend/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/frontend/components/ui/collapsible';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import type { DashboardResponseType } from '../types';

const SEGMENTS = [
  { key: 'inStock', label: 'In stock', className: 'seg-good' },
  { key: 'low', label: 'Low', className: 'seg-warning' },
  { key: 'out', label: 'Out', className: 'seg-critical' },
] as const;

export const StockHealthChart = ({ health, className }: { health: DashboardResponseType['stockHealth']; className?: string }) => {
  const total = health.inStock + health.low + health.out || 1;
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Stock levels</CardTitle>
        <CardDescription>SKUs by stock status</CardDescription>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 overflow-y-auto">
        <div className="stack-bar" role="img" aria-label={`${health.inStock} in stock, ${health.low} low, ${health.out} out of stock`}>
          {SEGMENTS.map((s) =>
            health[s.key] ? (
              <span
                key={s.key}
                className={`stack-seg ${s.className}`}
                style={{ flexGrow: health[s.key] / total }}
                title={`${s.label}: ${health[s.key]} SKUs`}
              />
            ) : null,
          )}
        </div>
        <ul className="chart-legend">
          {SEGMENTS.map((s) => (
            <li key={s.key}>
              <span className={`legend-dot ${s.className}`} aria-hidden />
              {s.label} <strong>{health[s.key]}</strong>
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
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col" className="num">SKUs</TableHead>
                  <TableHead scope="col" className="num">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SEGMENTS.map((s) => (
                  <TableRow key={s.key}>
                    <TableHead scope="row">{s.label}</TableHead>
                    <TableCell className="num">{health[s.key]}</TableCell>
                    <TableCell className="num">{Math.round((health[s.key] / total) * 100)}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
};
