import { Badge } from '@/frontend/components/ui/badge';
import { Button } from '@/frontend/components/ui/button';
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { businessesService } from '@/frontend/features/businesses/services';
import type { ItemResponseType } from '@/frontend/features/inventory/types';
import { useItemDrawer } from '@/frontend/hooks/use-item-drawer';
import { FormatMoney, FormatQty } from '@/frontend/utils/format';
import { StageOf } from '../lib/order-flow';
import { ordersService } from '../services';
import type { OrderResponseType } from '../types';

type Props = { order: OrderResponseType; stock: Map<string, ItemResponseType> };

export const OrderLines = ({ order, stock }: Props) => {
  const business = businessesService.useBusiness();
  const { labels, orderFlow } = business.template;
  const drawer = useItemDrawer();
  const consume = ordersService.useConsumeOrder();
  const stage = StageOf(orderFlow, order.status);
  const working = Boolean(stage?.consumeLines) && !order.closed;
  const before = !order.reserves && !order.closed;

  return (
    <Table density="compact">
      <TableCaption className="sr-only">Lines on {order.number}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Item</TableHead>
          <TableHead scope="col">{labels.location}</TableHead>
          <TableHead scope="col" className="num">Qty</TableHead>
          <TableHead scope="col" className="num">{before ? 'Available' : labels.consumed}</TableHead>
          <TableHead scope="col" className="num">Amount</TableHead>
          {working && <TableHead scope="col"><span className="sr-only">Action</span></TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {order.lines.map((l) => {
          const item = stock.get(l.sku);
          const done = l.done >= l.qty;
          const short = before && l.kind !== 'SERVICE' && (item?.available ?? 0) < l.qty;
          return (
            <TableRow key={l.sku}>
              <TableHead scope="row">
                <Button variant="unstyled" className="row-title" onClick={() => drawer.open(l.sku)}>
                  <span className="cell-strong">{l.name}</span>
                  <span className="cell-sub mono">{l.sku}{l.kind === 'MADE' ? ` · ${labels.made.toLowerCase()}` : ''}</span>
                </Button>
              </TableHead>
              <TableCell className="mono">{l.location ?? 'Not set'}</TableCell>
              <TableCell className="num">{FormatQty(l.qty, l.unit)}</TableCell>
              <TableCell className={short ? 'num text-critical' : 'num'}>
                {before ? (l.kind === 'SERVICE' ? 'n/a' : (item?.available ?? 'n/a')) : done ? `✓ ${l.done}` : `${l.done} / ${l.qty}`}
              </TableCell>
              <TableCell className="num">{FormatMoney(l.qty * l.unitPrice, business.currency)}</TableCell>
              {working && (
                <TableCell className="cell-actions">
                  {done ? (
                    <Badge variant="good" size="sm">{labels.consumed}</Badge>
                  ) : (
                    <Button variant="outline" size="sm" icon="box" onClick={() => consume.mutate({ number: order.number, sku: l.sku })}>
                      {labels.consume}
                    </Button>
                  )}
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableHead scope="row" colSpan={4} className="num">Total</TableHead>
          <TableCell className="num strong">{FormatMoney(order.total, business.currency)}</TableCell>
          {working && <TableCell />}
        </TableRow>
      </TableFooter>
    </Table>
  );
};
