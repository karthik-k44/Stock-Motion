import { Link } from 'react-router';
import { EmptyState } from '@/frontend/components/feedback';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { paths } from '@/frontend/config/paths';
import { businessesService } from '@/frontend/features/businesses/services';
import { DeliveryStatusBadge } from '@/frontend/features/deliveries/components/DeliveryStatusBadge';
import type { DeliveryResponseType } from '@/frontend/features/deliveries/types';
import { FormatDateTime, FormatNumber } from '@/frontend/utils/format';

export const UpcomingDeliveries = ({ deliveries, className }: { deliveries: DeliveryResponseType[]; className?: string }) => {
  const { labels } = businessesService.useBusiness().template;
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{labels.deliveries}</CardTitle>
        <CardAction><Link className="link small" to={paths.deliveries}>See all</Link></CardAction>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 overflow-y-auto">
        {!deliveries.length ? (
          <EmptyState icon="truck" title="Nothing on the way" />
        ) : (
          <ul className="mini-list">
            {deliveries.map((d) => (
              <li key={d.number}>
                <Link to={paths.delivery(d.number)} className="mini-row">
                  <span>
                    <span className="mono strong">{d.number}</span> · {d.supplierName}
                    <span className="muted small block">Expected {FormatDateTime(d.expectedAt)} · {FormatNumber(d.totalExpected)} units</span>
                  </span>
                  <DeliveryStatusBadge status={d.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};
