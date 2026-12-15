import { Link } from 'react-router';
import { Badge } from '@/frontend/components/ui/badge';
import { paths } from '@/frontend/config/paths';
import { useCanOpen } from '@/frontend/features/businesses/lib/role-tabs';
import { businessesService } from '@/frontend/features/businesses/services';
import { AppTabEnum } from '@/frontend/features/businesses/types';
import { FormatDateTime } from '@/frontend/utils/format';
import type { ItemDetailResponseType } from '../types';

export const ItemOpenWork = ({ item }: { item: ItemDetailResponseType }) => {
  const canOpen = useCanOpen();
  const { template } = businessesService.useBusiness();
  if (!item.openOrders.length && !item.incomingDeliveries.length) {
    return <p className="muted small">Not on any open {template.labels.orders.toLowerCase()} or {template.labels.deliveries.toLowerCase()}.</p>;
  }
  const reserving = new Set(template.orderFlow.filter((s) => s.reserves).map((s) => s.status));
  return (
    <ul className="open-work">
      {item.openOrders.map((o) => (
        <li key={o.number}>
          {canOpen(AppTabEnum.ORDERS) ? <Link to={paths.order(o.number)} className="link mono">{o.number}</Link> : <span className="mono">{o.number}</span>} {o.customerName} · {o.qty - o.done} {item.unit} to {template.labels.consume.toLowerCase()}
          <Badge variant={reserving.has(o.status) ? 'reserved' : 'neutral'} size="sm" className="ml-1.5">{reserving.has(o.status) ? 'Reserved' : 'Not reserved yet'}</Badge>
        </li>
      ))}
      {item.incomingDeliveries.map((d) => (
        <li key={d.number}>
          {canOpen(AppTabEnum.DELIVERIES) ? <Link to={paths.delivery(d.number)} className="link mono">{d.number}</Link> : <span className="mono">{d.number}</span>} {d.supplierName} · +{d.expected} {item.unit} expected {FormatDateTime(d.expectedAt)}
          <Badge variant="incoming" size="sm" className="ml-1.5">Incoming</Badge>
        </li>
      ))}
    </ul>
  );
};
