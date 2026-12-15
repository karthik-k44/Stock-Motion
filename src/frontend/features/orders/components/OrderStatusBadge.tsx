import { Badge } from '@/frontend/components/ui/badge';
import { businessesService } from '@/frontend/features/businesses/services';
import { StatusLabel, StatusLook } from '../lib/order-flow';

export const OrderStatusBadge = ({ status }: { status: string }) => {
  const { template } = businessesService.useBusiness();
  const look = StatusLook(template.orderFlow, status);
  return (
    <Badge variant={look.tone} icon={look.icon}>
      {StatusLabel(template.orderFlow, status)}
    </Badge>
  );
};
