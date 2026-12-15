import { Link } from 'react-router';
import { ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { Button } from '@/frontend/components/ui/button';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { paths } from '@/frontend/config/paths';
import { businessesService } from '@/frontend/features/businesses/services';
import { FormatDateTime, FormatMoney, FormatNumber } from '@/frontend/utils/format';
import { deliveriesService } from '../services';
import { DeliveryStatusTypeEnum } from '../types';
import { DeliveryStatusBadge } from './DeliveryStatusBadge';
import { ReceiveLinesForm } from './ReceiveLinesForm';

export const DeliveryDetail = ({ number }: { number: string }) => {
  const business = businessesService.useBusiness();
  const { labels } = business.template;
  const { data: d, isPending, isError, error, refetch } = deliveriesService.useGetDelivery(number);
  const status = deliveriesService.useUpdateDeliveryStatus();

  if (isPending) return <SkeletonRows rows={5} height={48} label="Loading" />;
  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const received = d.status === DeliveryStatusTypeEnum.RECEIVED;
  return (
    <article className="order-detail" aria-labelledby="dlv-title">
      <Link to={paths.deliveries} className="link back-link">← All {labels.deliveries.toLowerCase()}</Link>
      <header className="order-detail-head">
        <div>
          <h2 id="dlv-title" className="order-detail-title">
            <span className="mono">{d.number}</span> · {d.supplierName}
          </h2>
          <p className="muted small">
            {[d.vehicle && `${labels.vehicle}: ${d.vehicle}`, d.reference && `ref ${d.reference}`].filter(Boolean).join(' · ')}
            {(d.vehicle || d.reference) && ' · '}expected {FormatDateTime(d.expectedAt)}
            {d.receivedAt && ` · received ${FormatDateTime(d.receivedAt)}`} · {FormatMoney(d.totalCost, business.currency)}
          </p>
        </div>
        <DeliveryStatusBadge status={d.status} />
      </header>

      {!received && (
        <div className="order-actions">
          {d.status === DeliveryStatusTypeEnum.SCHEDULED && (
            <Button variant="outline" icon="truck" onClick={() => status.mutate({ number: d.number, to: DeliveryStatusTypeEnum.IN_TRANSIT })}>Mark on the way</Button>
          )}
          {d.status !== DeliveryStatusTypeEnum.ARRIVED && (
            <Button variant="outline" icon="box" onClick={() => status.mutate({ number: d.number, to: DeliveryStatusTypeEnum.ARRIVED })}>Mark arrived</Button>
          )}
        </div>
      )}

      {received ? (
        <Table density="compact">
          <TableCaption className="sr-only">Received lines</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Item</TableHead>
              <TableHead scope="col">{labels.location}</TableHead>
              <TableHead scope="col" className="num">Expected</TableHead>
              <TableHead scope="col" className="num">Received</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {d.lines.map((l) => (
              <TableRow key={l.sku}>
                <TableHead scope="row">
                  <span className="cell-strong">{l.name}</span>
                  <span className="cell-sub mono">{l.sku}</span>
                </TableHead>
                <TableCell className="mono">{l.location ?? 'Not set'}</TableCell>
                <TableCell className="num">{FormatNumber(l.expected)} {l.unit}</TableCell>
                <TableCell className={l.received !== l.expected ? 'num text-critical' : 'num'}>{FormatNumber(l.received ?? 0)} {l.unit}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <ReceiveLinesForm key={d.number} delivery={d} />
      )}
    </article>
  );
};
